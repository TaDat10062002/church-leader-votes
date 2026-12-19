"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Church,
  LogOut,
  RefreshCw,
  Trash2,
  Users,
  Vote,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, Surface } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { Chip } from "@/components/ui/chip";
import { AppHeader } from "@/components/ui/app-header";
import {
  DashboardChartOrientationSwitch,
  DashboardResultsChart,
  type DashboardChartOrientation,
} from "@/components/dashboard-results-chart";
import type { ResultRow } from "@/lib/types";
import { shouldRefreshResults } from "@/lib/results";
import { useLocale } from "@/components/locale/locale-provider";
import { candidateName } from "@/lib/candidate-name";
import { canOptimizeCandidateImage } from "@/lib/candidate-image";
import { apiErrorMessage } from "@/lib/i18n";
import Image from "next/image";
import { getResults, logoutAdmin, resetElection } from "@/app/actions";

type Results = { election: { id: string } | null; results: ResultRow[] };

export default function Dashboard({ initial }: { initial: Awaited<ReturnType<typeof getResults>> }) {
  const router = useRouter();
  const { locale, t, number, time } = useLocale();
  const localeRef = useRef(locale);
  const translateRef = useRef(t);
  localeRef.current = locale;
  translateRef.current = t;
  const [data, setData] = useState<Results>(initial.ok ? initial.data : { election: null, results: [] });
  const [error, setError] = useState(initial.ok ? "" : apiErrorMessage(locale, initial.code));
  const [loading, setLoading] = useState(false);
  const [updated, setUpdated] = useState<Date | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);
  const [resetError, setResetError] = useState("");
  const [chartOrientation, setChartOrientation] =
    useState<DashboardChartOrientation>("vertical");
  const electionId = data.election?.id;
  const resetDialog = useRef<HTMLDialogElement>(null);
  const supabase = useMemo(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    return url && key ? createClient(url, key) : null;
  }, []);
  const refresh = useCallback(async () => {
    try {
      const response = await getResults();
      if (!response.ok && response.status === 401) {
        router.replace("/vote");
        return;
      }
      if (!response.ok)
        throw new Error(apiErrorMessage(localeRef.current, response.code));
      setData(response.data);
      setError("");
      setUpdated(new Date());
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : translateRef.current("cannotLoadResults"),
      );
    } finally {
      setLoading(false);
    }
  }, [router]);
  useEffect(() => {
    const dialog = resetDialog.current;
    if (!dialog) return;
    if (resetOpen && !dialog.open) dialog.showModal();
    else if (!resetOpen && dialog.open) dialog.close();
  }, [resetOpen]);
  useEffect(() => {
    if (!electionId || !supabase) return;
    let refreshTimer: ReturnType<typeof setTimeout> | undefined;
    const channel = supabase
      .channel(`election-${electionId}`)
      .on("broadcast", { event: "vote-recorded" }, () => {
        if (shouldRefreshResults("vote-recorded")) {
          clearTimeout(refreshTimer);
          refreshTimer = setTimeout(() => void refresh(), 1000);
        }
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED" && shouldRefreshResults("subscribed"))
          void refresh();
      });
    return () => {
      clearTimeout(refreshTimer);
      void supabase.removeChannel(channel);
    };
  }, [electionId, refresh, supabase]);
  useEffect(() => {
    const onFocus = () => {
      if (document.visibilityState === "visible" && shouldRefreshResults("focus")) void refresh();
    };
    const timer = window.setInterval(onFocus, 15_000);
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [refresh]);
  const totalSelections = data.results.reduce((sum, row) => sum + row.total, 0);

  async function logout() {
    await logoutAdmin();
    router.replace("/vote");
  }
  async function confirmReset() {
    setResetBusy(true);
    setResetError("");
    try {
      const response = await resetElection();
      if (!response.ok && response.status === 401) {
        router.replace("/vote");
        return;
      }
      if (!response.ok)
        throw new Error(
          apiErrorMessage(locale, response.code || "ELECTION_RESET_FAILED"),
        );
      setData({ election: null, results: [] });
      setUpdated(null);
      setResetOpen(false);
      router.replace("/import-file");
    } catch (e) {
      setResetError(e instanceof Error ? e.message : t("cannotResetElection"));
    } finally {
      setResetBusy(false);
    }
  }
  return (
    <main className="mx-auto min-h-dvh max-w-7xl px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
      <AppHeader rowClassName="flex-wrap gap-2 sm:gap-3">
        <a
          href="/dashboard"
          aria-label={t("dashboard")}
          className="flex shrink-0 items-center gap-2 sm:gap-3"
        >
          <Chip className="grid size-9 shrink-0 place-items-center rounded-full bg-moss/10 text-moss sm:size-10">
            <Church size={19} />
          </Chip>
          <span className="hidden sm:block">
            <span className="block text-sm font-semibold text-ink">
              {t("dashboard")}
            </span>
            <span className="block text-[11px] text-ink/65">
              {t("liveResults")}
            </span>
          </span>
        </a>
        <div className="flex shrink-0 flex-nowrap justify-end gap-1 sm:gap-2">
          <Button
            variant="danger"
            aria-label={t("rerunElection")}
            onClick={() => {
              setResetError("");
              setResetOpen(true);
            }}
            aria-haspopup="dialog"
            size="md"
            className="w-10 !px-0 sm:w-auto sm:!px-5"
          >
            <Trash2 size={16} />
            <span className="hidden sm:inline">{t("rerunElection")}</span>
          </Button>
          <Button
            variant="secondary"
            aria-label={t("candidateList")}
            onClick={() => router.push("/import-file")}
            size="md"
            className="w-10 !px-0 sm:w-auto sm:!px-5"
          >
            <Users size={16} />
            <span className="hidden sm:inline">{t("candidateListShort")}</span>
          </Button>
          <Button
            variant="ghost"
            onClick={logout}
            aria-label={t("logout")}
            size="md"
            className="w-10 !px-0 sm:w-auto sm:!px-5"
          >
            <LogOut size={17} />
            <span className="hidden sm:inline">{t("logout")}</span>
          </Button>
        </div>
      </AppHeader>
      <section className="mt-8 flex flex-col justify-between gap-4 sm:mt-12 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-moss">
            {t("inProgress")}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {t("voteSummary")}
          </h1>
          <p className="mt-2 text-sm text-ink/65">{t("chartAutoUpdate")}</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-ink/65">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-leaf opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-moss" />
          </span>
          {updated ? t("updatedAt", { time: time(updated) }) : t("connecting")}
          <IconButton
            size="md"
            onClick={refresh}
            aria-label={t("reloadResults")}
          >
            <RefreshCw size={15} />
          </IconButton>
        </div>
      </section>
      {error && (
        <p
          role="alert"
          className="mt-5 rounded-xl bg-[var(--app-danger-bg)] px-4 py-3 text-sm text-[var(--app-danger)]"
        >
          {error}
        </p>
      )}
      {loading ? (
        <Card className="mt-8 grid min-h-80 place-items-center text-moss">
          <RefreshCw className="animate-spin" />
        </Card>
      ) : !data.election ? (
        <Card className="mt-8 p-8 text-center">
          <p className="font-semibold">{t("noOpenElection")}</p>
          <Button className="mt-4" onClick={() => router.push("/import-file")}>
            {t("importList")}
          </Button>
        </Card>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Card className="p-4 sm:p-5">
              <Chip className="grid h-9 w-9 place-items-center rounded-xl bg-moss/10 text-moss">
                <Users size={18} />
              </Chip>
              <p className="mt-4 text-2xl font-semibold">
                {data.results.length}
              </p>
              <p className="mt-1 text-xs text-ink/65">{t("candidates")}</p>
            </Card>
            <Card className="p-4 sm:p-5">
              <Chip className="grid h-9 w-9 place-items-center rounded-xl bg-gold/20 text-ink">
                <Vote size={18} />
              </Chip>
              <p className="mt-4 text-2xl font-semibold">
                {number(totalSelections)}
              </p>
              <p className="mt-1 text-xs text-ink/65">{t("validSelections")}</p>
            </Card>
            <Card className="col-span-2 p-4 sm:col-span-1 sm:p-5">
              <Chip className="grid h-9 w-9 place-items-center rounded-xl bg-moss/10 text-moss">
                <Activity size={18} />
              </Chip>
              <p className="mt-4 flex items-center gap-2 text-lg font-semibold">
                {t("realtime")} <ArrowUpRight size={16} />
              </p>
              <p className="mt-1 text-xs text-ink/65">{t("totalsUpdating")}</p>
            </Card>
          </div>
          <Card
            className="mt-5 overflow-hidden p-4 sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold text-ink">
                  {t("selectionsByCandidate")}
                </h2>
                <p className="mt-1 text-xs text-ink/65">
                  {t("descendingOrder")}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <Chip className="rounded-full bg-moss/10 px-3 py-1.5 text-xs font-semibold text-moss">
                  {t("candidateCount", { count: number(data.results.length) })}
                </Chip>
                <DashboardChartOrientationSwitch
                  orientation={chartOrientation}
                  onChange={setChartOrientation}
                />
              </div>
            </div>
            {data.results.length ? (
              <div className="mt-5 overflow-x-auto lg:overflow-x-hidden">
                <div
                  className="w-full min-w-[var(--candidate-chart-width)] lg:min-w-0"
                  style={
                    {
                      "--candidate-chart-width": `${chartOrientation === "vertical" ? Math.max(620, data.results.length * 112) : 620}px`,
                      height:
                        chartOrientation === "vertical"
                          ? 390
                          : Math.max(390, data.results.length * 42),
                    } as CSSProperties
                  }
                >
                  <DashboardResultsChart
                    results={data.results}
                    orientation={chartOrientation}
                  />
                </div>
              </div>
            ) : (
              <div className="grid h-64 place-items-center text-sm text-ink/65">
                {t("noValidBallots")}
              </div>
            )}
          </Card>
          <section className="mt-7">
            <h2 className="mb-3 font-semibold">{t("currentRanking")}</h2>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {data.results.map((row, index) => (
                <Surface key={row.id} className="flex items-center gap-3 p-3">
                  <span className="w-7 shrink-0 text-center text-sm font-bold text-ink/65">
                    {number(index + 1)}
                  </span>
                  <Image
                    src={row.image_url}
                    unoptimized={!canOptimizeCandidateImage(row.image_url)}
                    alt=""
                    width={44}
                    height={44}
                    className="h-11 w-11 rounded-full object-cover"
                  />
                  <span className="min-w-0 flex-1 break-words text-sm font-semibold">
                    {candidateName(row, locale)}
                  </span>
                  <Chip className="shrink-0 rounded-lg px-3 py-2 text-sm font-bold">
                    {number(row.total)}
                  </Chip>
                </Surface>
              ))}
            </div>
          </section>
        </>
      )}
      <dialog
        ref={resetDialog}
        aria-labelledby="reset-election-title"
        aria-describedby="reset-election-description"
        // Not a scroll box (the browser makes a modal dialog one): the glass draws past the card, and that would scroll.
        className="native-modal m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-visible rounded-2xl border-0 bg-transparent p-0 text-ink"
        onCancel={(event) => {
          event.preventDefault();
          if (!resetBusy) setResetOpen(false);
        }}
        onClose={() => setResetOpen(false)}
      >
        <Card className="flex max-h-[calc(100dvh-2rem)] flex-col p-6 sm:p-7">
          {/* On a short screen the text scrolls; the buttons stay. */}
          <div className="flex min-h-0 items-start gap-4 overflow-y-auto">
            <Chip className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--app-danger-bg)] text-[var(--app-danger)]">
              <AlertTriangle size={21} />
            </Chip>
            <div>
              <h2 id="reset-election-title" className="text-lg font-semibold">
                {t("confirmRerun")}
              </h2>
              <p
                id="reset-election-description"
                className="mt-2 text-sm leading-6 text-ink/65"
              >
                {t("rerunWarning")}
              </p>
            </div>
          </div>
          {resetError && (
            <p
              role="alert"
              className="mt-4 rounded-xl bg-[var(--app-danger-bg)] px-4 py-3 text-sm text-[var(--app-danger)]"
            >
              {resetError}
            </p>
          )}
          <div className="mt-6 flex flex-col justify-end gap-2 sm:flex-row">
            <Button
              type="button"
              variant="soft"
              disabled={resetBusy}
              autoFocus
              onClick={() => setResetOpen(false)}
            >
              {t("cancel")}
            </Button>
            <Button
              type="button"
              variant="danger"
              disabled={resetBusy}
              onClick={confirmReset}
              aria-busy={resetBusy}
            >
              {resetBusy ? (
                <RefreshCw size={16} className="animate-spin" />
              ) : (
                <Trash2 size={16} />
              )}{" "}
              {resetBusy ? t("deleting") : t("confirm")}
            </Button>
          </div>
        </Card>
      </dialog>
    </main>
  );
}
