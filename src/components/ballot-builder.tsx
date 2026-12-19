"use client";

import { memo, useRef, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Check, LoaderCircle, RotateCcw, Send, X } from "lucide-react";
import { GlassSlideToConfirm } from "@/components/liquid-glass";
import { Button } from "@/components/ui/button";
import { Card, Panel } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/utils";
import type { Candidate } from "@/lib/types";
import { candidateName } from "@/lib/candidate-name";
import { canOptimizeCandidateImage } from "@/lib/candidate-image";
import { useLocale } from "@/components/locale/locale-provider";
import Image from "next/image";

/** How a send ended: sent, refused because this device already voted, or failed (worth trying again). */
export type SubmitOutcome = "sent" | "alreadyVoted" | "failed";

type Props = {
  candidates: Candidate[];
  error: string;
  setError: (value: string) => void;
  sending: boolean;
  onSubmit: (candidateIds: string[]) => Promise<SubmitOutcome>;
};

const CandidateOption = memo(function CandidateOption({
  candidate,
  index,
  slotIndex,
}: {
  candidate: Candidate;
  index: number;
  slotIndex: number;
}) {
  const { locale, t, number } = useLocale();
  const name = candidateName(candidate, locale);
  const selected = slotIndex >= 0;

  return (
    <Card look="liquid" selected={selected} className="min-w-0 rounded-2xl">
    <button
      type="button"
      data-candidate-id={candidate.id}
      aria-pressed={selected}
      aria-label={`${name}${selected ? t("candidateSelectedAt", { slot: number(slotIndex + 1) }) : t("tapToSelect")}`}
      className={cn("group flex min-h-[7rem] w-full min-w-0 touch-manipulation flex-col items-center justify-center gap-2 rounded-[inherit] px-2 py-3 text-center outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-moss focus-visible:ring-offset-2", selected && "ring-2 ring-inset ring-moss/70")}
    >
      <span className="relative block h-12 w-12 shrink-0 sm:h-14 sm:w-14">
        <Image
          src={candidate.image_url}
          unoptimized={!canOptimizeCandidateImage(candidate.image_url)}
          alt=""
          fill
          sizes="(min-width: 640px) 56px, 48px"
          className={`h-full w-full rounded-full border-2 object-cover ${selected ? "border-moss" : "border-border"}`}
        />
        <span
          className={`absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full px-1 text-[10px] font-bold shadow-sm ${selected ? "bg-moss text-[color:var(--app-on-moss)]" : "bg-ink/75 text-[color:var(--app-page-color)] opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100"}`}
          aria-hidden="true"
        >
          {selected ? number(slotIndex + 1) : <Check size={11} />}
        </span>
      </span>
      <span className="w-full break-words text-sm font-semibold leading-5 text-ink">
        {name}
      </span>
      <span className="sr-only">
        {t("candidate", { index: number(index + 1) })}
        {selected ? t("candidateSelected") : ""}
      </span>
    </button>
    </Card>
  );
});

function BallotSlot({
  index,
  candidate,
  onRemove,
  inSheet,
}: {
  index: number;
  candidate?: Candidate;
  onRemove: () => void;
  /** On the mobile sheet, itself glass over the page: clear glass there would bend the page under the sheet. */
  inSheet: boolean;
}) {
  const { locale, t, number } = useLocale();
  const name = candidate ? candidateName(candidate, locale) : "";
  const label = `${t("ballotSlot", { index: number(index + 1) })}${candidate ? `, ${name}` : t("slotEmpty")}`;
  const layout = "relative flex min-h-[5.25rem] min-w-0 flex-col justify-between rounded-2xl p-1.5 text-left sm:min-h-[5.5rem] sm:p-2";
  const content = (
    <>
      <div className="flex items-center justify-between gap-1">
        <span
          className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-bold sm:h-6 sm:w-6 sm:text-xs ${candidate ? "bg-moss text-[color:var(--app-on-moss)]" : "bg-ink/5 text-ink/75"}`}
        >
          {number(index + 1)}
        </span>
        {candidate ? (
          <IconButton
            size="md"
            material="tinted"
            onClick={onRemove}
            aria-label={t("removeCandidate", {
              name,
              index: number(index + 1),
            })}
            className="bg-white text-ink/75 hover:text-[var(--app-danger)]"
          >
            <X size={15} aria-hidden="true" />
          </IconButton>
        ) : (
          <span className="size-10" aria-hidden="true" />
        )}
      </div>
      {candidate ? (
        <div className="flex min-w-0 items-center gap-1.5 pb-0.5 sm:gap-2">
          <Image
            src={candidate.image_url}
            unoptimized={!canOptimizeCandidateImage(candidate.image_url)}
            alt=""
            width={32}
            height={32}
            className="h-7 w-7 shrink-0 rounded-full object-cover sm:h-8 sm:w-8"
          />
          <span className="min-w-0 break-words text-xs font-semibold leading-4 text-ink">
            {name}
          </span>
        </div>
      ) : (
        <span className="pb-1 text-[11px] leading-4 text-ink/75 sm:text-xs">
          {t("emptySlot")}
        </span>
      )}
    </>
  );
  if (!candidate) {
    return <div role="group" aria-label={label} className={cn(layout, "border border-dashed border-ink/20 bg-white/25")}>{content}</div>;
  }
  return inSheet ? (
    <Card role="group" aria-label={label} material="tinted" className={cn(layout, "bg-blue-50")}>{content}</Card>
  ) : (
    <Card role="group" aria-label={label} look="liquid" selected className={layout}>{content}</Card>
  );
}

export default function BallotBuilder({
  candidates,
  error,
  setError,
  sending,
  onSubmit,
}: Props) {
  const { locale, t, number } = useLocale();
  const [slots, setSlots] = useState<Array<string | null>>(() =>
    Array(9).fill(null),
  );
  const [confirmOpen, setConfirmOpen] = useState(false);
  // The slide has sent the ballot: it stays confirmed (not dimmed) while the page moves on.
  const [sent, setSent] = useState(false);
  // What the slide says if the ballot was not sent; none after a cancel (it just goes back).
  const [slideError, setSlideError] = useState<string>();
  // This device has voted already: sliding again can only be refused again.
  const [alreadyVoted, setAlreadyVoted] = useState(false);
  // The slide waits on the dialog: settled by the dialog's confirm or cancel.
  const slideWait = useRef<{ resolve: () => void; reject: (error: Error) => void } | null>(null);
  const slideBox = useRef<HTMLDivElement>(null);
  const [ballotOpen, setBallotOpen] = useState(false);
  const selectedIds = slots.filter((id): id is string => Boolean(id));
  const slotByCandidate = new Map(
    slots.flatMap((id, index) => (id ? [[id, index] as const] : [])),
  );
  const byId = new Map(
    candidates.map((candidate) => [candidate.id, candidate]),
  );

  function clearSlot(slotIndex: number) {
    setSlots((current) =>
      current.map((id, index) => (index === slotIndex ? null : id)),
    );
    setError("");
  }

  function toggleCandidate(candidateId: string) {
    const selectedIndex = slotByCandidate.get(candidateId);
    if (selectedIndex !== undefined) {
      clearSlot(selectedIndex);
      return;
    }
    const emptyIndex = slots.findIndex((id) => id === null);
    if (emptyIndex < 0) {
      setError(t("ballotFull"));
      return;
    }
    setSlots((current) =>
      current.map((id, index) => (index === emptyIndex ? candidateId : id)),
    );
    setError("");
  }

  // Sliding to the end opens the confirmation; the slide waits on it. Cancelled, the slide
  // goes back; not sent, it springs back and says so (the page's notice gives the reason).
  function requestSubmit() {
    if (!selectedIds.length) {
      setError(t("ballotInvalid"));
      throw new Error(t("ballotInvalid"));
    }
    setError("");
    setSlideError(undefined);
    setConfirmOpen(true);
    return new Promise<void>((resolve, reject) => {
      slideWait.current = { resolve, reject };
    });
  }

  function cancelSubmit() {
    setConfirmOpen(false);
    slideWait.current?.reject(new Error("cancelled"));
    slideWait.current = null;
  }

  async function submit() {
    setConfirmOpen(false);
    const wait = slideWait.current;
    slideWait.current = null;
    const outcome = await onSubmit(selectedIds);
    if (outcome === "sent") {
      setSent(true);
      setSlots(Array(9).fill(null));
      wait?.resolve();
      return;
    }
    const reason = t(outcome === "alreadyVoted" ? "slideAlreadyVoted" : "sendFailedRetry");
    if (outcome === "alreadyVoted") setAlreadyVoted(true);
    setSlideError(reason);
    wait?.reject(new Error(reason));
  }

  const selectedNames = selectedIds
    .map((id) => byId.get(id))
    .filter((candidate): candidate is Candidate => Boolean(candidate))
    .map((candidate) => candidateName(candidate, locale));

  const ballotSlots = (inSheet: boolean) => slots.map((id, index) => (
    <BallotSlot
      key={index}
      index={index}
      candidate={id ? byId.get(id) : undefined}
      onRemove={() => clearSlot(index)}
      inSheet={inSheet}
    />
  ));

  return (
    <>
      <Panel className="mx-auto mt-6 max-w-5xl p-4 sm:mt-8 sm:p-6 lg:max-w-6xl">
        <div className="mb-2 flex items-end justify-between gap-2 sm:mb-3">
          <div>
            <h2 className="text-base font-semibold text-ink sm:text-lg">
              {t("candidateList")}
            </h2>
            <p className="mt-1 text-sm text-ink/75">
              {t("tapToAdd")}
            </p>
          </div>
          <span className="text-[10px] text-ink/75 sm:text-xs">
            {t("candidateCount", { count: number(candidates.length) })}
          </span>
        </div>
        <div
          className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-5"
          onClick={(event) => {
            const button = (event.target as Element).closest<HTMLButtonElement>(
              "button[data-candidate-id]",
            );
            if (button && event.currentTarget.contains(button)) {
              toggleCandidate(button.dataset.candidateId!);
            }
          }}
        >
          {candidates.map((candidate, index) => (
            <CandidateOption
              key={candidate.id}
              candidate={candidate}
              index={index}
              slotIndex={slotByCandidate.get(candidate.id) ?? -1}
            />
          ))}
        </div>
      </Panel>

      <Panel className="mx-auto mt-3 hidden max-w-5xl p-2.5 sm:mt-6 sm:block sm:p-5 lg:max-w-6xl lg:p-6">
        <div className="mb-2 flex items-center justify-between gap-2 sm:mb-3 lg:mb-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.16em] text-moss sm:text-xs">
              {t("ballot")}
            </p>
            <p className="mt-0.5 text-[11px] text-ink/75 sm:text-sm">
              {t("tapToRemove")}
            </p>
          </div>
          <Chip
            aria-live="polite"
            className="rounded-full px-2.5 py-1 text-xs font-bold text-ink sm:px-3 sm:py-1.5 sm:text-sm"
          >
            {selectedIds.length} / 9
          </Chip>
        </div>
        <div className="grid grid-cols-3 gap-1.5 sm:gap-3 lg:gap-4">
          {ballotSlots(false)}
        </div>
      </Panel>

      <DialogPrimitive.Root open={ballotOpen} onOpenChange={setBallotOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="modal-backdrop fixed inset-0 z-40 sm:hidden" />
          <DialogPrimitive.Content
            asChild
            className="fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col rounded-t-3xl rounded-b-none p-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] text-ink shadow-xl outline-none sm:hidden"
          >
            <Card>
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <DialogPrimitive.Title className="text-base font-semibold">
                    {t("ballot")}
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Description className="mt-1 text-sm text-ink/75">
                    {t("tapToUnselect")}
                  </DialogPrimitive.Description>
                </div>
                <DialogPrimitive.Close asChild>
                  <IconButton material="tinted" className="bg-white" aria-label={t("closeBallot")}>
                    <X size={18} aria-hidden="true" />
                  </IconButton>
                </DialogPrimitive.Close>
              </div>
              <p
                aria-live="polite"
                className="mb-3 text-sm font-semibold text-moss"
              >
                {t("selectedCount", { count: number(selectedIds.length) })}
              </p>
              {/* The glass pane never scrolls (its glass would be clipped); the slots scroll inside it. */}
              {/* The glass of the slots and their buttons draws past them: clipped, so it never scrolls. */}
              <div className="-mx-3 min-h-0 overflow-y-auto">
                <div className="grid grid-cols-3 gap-2 overflow-clip px-3 py-2">{ballotSlots(true)}</div>
              </div>
              <div className="mt-4 flex gap-2">
                <Button
                  variant="soft"
                  className="flex-1"
                  onClick={() => {
                    setSlots(Array(9).fill(null));
                    setError("");
                  }}
                  disabled={sending || selectedIds.length === 0}
                >
                  <RotateCcw size={16} />
                  {t("clearAll")}
                </Button>
                <DialogPrimitive.Close asChild>
                  <Button className="flex-1">{t("done")}</Button>
                </DialogPrimitive.Close>
              </div>
            </Card>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
        <Card
          look="liquid"
          // Out of the layout under the open sheet: its glass buttons stand where the sheet's do, and glass buttons that overlap melt into one.
          className={cn("ballot-actions fixed inset-x-2 bottom-2 z-20 p-2.5 pb-[calc(env(safe-area-inset-bottom)+.625rem)] sm:relative sm:inset-auto sm:mx-auto sm:mt-6 sm:max-w-2xl sm:p-4", ballotOpen && "max-sm:hidden")}
        >
          {error && (
            <p
              role="alert"
              className="mx-auto mb-2 max-w-3xl rounded-xl bg-[var(--app-danger-bg)] px-4 py-2.5 text-sm text-[var(--app-danger)] sm:mb-3"
            >
              {error}
            </p>
          )}
          <div className="mb-2 flex items-center justify-between gap-3 sm:hidden">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-ink">{t("ballot")}</p>
              <p aria-live="polite" className="text-sm font-bold text-moss">
                {t("selectedShort", { count: number(selectedIds.length) })}
              </p>
            </div>
            <DialogPrimitive.Trigger asChild>
              <Button variant="secondary" size="md" className="shrink-0">
                {t("viewEditBallot")}
              </Button>
            </DialogPrimitive.Trigger>
          </div>
          <div className="mx-auto flex max-w-3xl gap-2 sm:justify-center">
            <Button
              variant="secondary"
              aria-label={t("clearSelection")}
              className="shrink-0 max-sm:hidden"
              onClick={() => {
                setSlots(Array(9).fill(null));
                setError("");
              }}
              disabled={sending || selectedIds.length === 0}
            >
              <RotateCcw size={16} />
              <span className="hidden sm:inline">{t("clearSelection")}</span>
            </Button>
            <div ref={slideBox} className="min-w-0 flex-1 sm:w-80 sm:flex-none">
              <GlassSlideToConfirm
                size="md"
                fillClassName="bg-moss text-white"
                pendingLabel={t(sending ? "sendingBallot" : "awaitingConfirm")}
                successLabel={t("ballotSent")}
                errorLabel={slideError}
                disabled={alreadyVoted || (!sent && selectedIds.length === 0)}
                onConfirm={requestSubmit}
              >
                {t("slideToSend")}
              </GlassSlideToConfirm>
            </div>
            <DialogPrimitive.Root
              open={confirmOpen}
              onOpenChange={(open) => {
                if (!open) cancelSubmit();
              }}
            >
              <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className="modal-backdrop fixed inset-0 z-50" />
                <DialogPrimitive.Content
                  asChild
                  className="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl p-6 text-ink shadow-xl outline-none"
                  // No trigger to return to: focus goes back to the slide.
                  onCloseAutoFocus={(event) => {
                    event.preventDefault();
                    slideBox.current?.querySelector<HTMLElement>("[role=slider]")?.focus();
                  }}
                >
                  <Card>
                    <DialogPrimitive.Title className="text-lg font-semibold">
                      {t("confirmSend")}
                    </DialogPrimitive.Title>
                    <DialogPrimitive.Description className="mt-2 text-sm leading-6 text-ink/75">
                      {t("submitWarning", {
                        count: number(selectedIds.length),
                      })}
                    </DialogPrimitive.Description>
                    <p className="mt-3 rounded-xl bg-moss/[.06] px-3 py-2 text-sm font-medium text-ink">
                      {selectedNames.join(" · ")}
                    </p>
                    <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
                      <DialogPrimitive.Close asChild>
                        <Button variant="soft" disabled={sending}>
                          {t("editAgain")}
                        </Button>
                      </DialogPrimitive.Close>
                      <Button onClick={() => void submit()} disabled={sending}>
                        {sending ? (
                          <LoaderCircle size={16} className="animate-spin" />
                        ) : (
                          <Send size={15} />
                        )}
                        {t("confirmSubmit")}
                      </Button>
                    </div>
                  </Card>
                </DialogPrimitive.Content>
              </DialogPrimitive.Portal>
            </DialogPrimitive.Root>
          </div>
        </Card>
      </DialogPrimitive.Root>
    </>
  );
}
