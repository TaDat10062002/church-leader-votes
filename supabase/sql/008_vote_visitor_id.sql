-- One ballot per device per election.
-- Apply after 001-007 while no election is open, and deploy the matching application
-- at the same time. Do not re-run 001 or 004 afterwards: they recreate the old
-- two-argument cast_vote, which does not check the device.
begin;

alter table public.votes add column if not exists visitor_id text;

create unique index if not exists votes_election_visitor_idx
  on public.votes(election_id, visitor_id) where visitor_id is not null;

drop function if exists public.cast_vote(uuid, uuid[]);

create or replace function public.cast_vote(p_election_id uuid, p_candidate_ids uuid[], p_visitor_id text)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_vote_id uuid;
  v_count integer;
  v_distinct integer;
  v_matches integer;
  v_visitor_id text := nullif(trim(p_visitor_id), '');
begin
  if p_candidate_ids is null then
    raise exception 'BALLOT_EMPTY' using errcode = '22023';
  end if;
  v_count := coalesce(array_length(p_candidate_ids, 1), 0);
  if v_count < 1 or v_count > 9 then
    raise exception 'BALLOT_SIZE_INVALID' using errcode = '22023';
  end if;
  select count(distinct id)::integer into v_distinct from unnest(p_candidate_ids) as id;
  if v_distinct <> v_count then
    raise exception 'DUPLICATE_CANDIDATE' using errcode = '22023';
  end if;
  if v_visitor_id is null then
    raise exception 'VISITOR_ID_REQUIRED' using errcode = '22023';
  end if;
  if not exists (select 1 from public.elections where id = p_election_id and status = 'opened') then
    raise exception 'ELECTION_NOT_OPEN' using errcode = '22023';
  end if;
  select count(*)::integer into v_matches from public.candidates
  where election_id = p_election_id and id = any(p_candidate_ids);
  if v_matches <> v_count then
    raise exception 'CANDIDATE_NOT_IN_ELECTION' using errcode = '22023';
  end if;
  if exists (select 1 from public.votes where election_id = p_election_id and visitor_id = v_visitor_id) then
    raise exception 'ALREADY_VOTED' using errcode = '23505';
  end if;

  -- The unique index settles concurrent submissions that both passed the check above.
  begin
    insert into public.votes(election_id, visitor_id) values (p_election_id, v_visitor_id)
    returning id into v_vote_id;
  exception when unique_violation then
    raise exception 'ALREADY_VOTED' using errcode = '23505';
  end;
  insert into public.vote_selections(vote_id, candidate_id, slot_number)
  select v_vote_id, candidate_id, ordinality::integer
  from unnest(p_candidate_ids) with ordinality as rows(candidate_id, ordinality);
  return v_vote_id;
end;
$$;

revoke all on function public.cast_vote(uuid, uuid[], text) from public, anon, authenticated;
grant execute on function public.cast_vote(uuid, uuid[], text) to service_role;

commit;
