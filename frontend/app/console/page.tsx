"use client";

import Link from "next/link";
import {
  Check,
  ChevronDown,
  Code2,
  ExternalLink,
  FilePlus2,
  FileText,
  History,
  Loader2,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Footer } from "../../components/Footer";
import { Navbar } from "../../components/Navbar";
import { StatusPill } from "../../components/status-pill";
import { SystemIntegrity, SystemIntegritySkeleton } from "../../components/system-integrity";
import {
  approveJob,
  clearFailedJobs,
  createDemoJob,
  getJob,
  getSetupStatus,
  Job,
  listJobs,
  rejectJob,
  SetupStatus,
} from "../../lib/api";

type QueueAction = "refresh" | "demo" | "clear" | "toggle" | null;
type ReviewAction = "approve" | "reject" | null;

export default function ConsolePage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [setup, setSetup] = useState<SetupStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [showFailed, setShowFailed] = useState(false);
  const [busyAction, setBusyAction] = useState<QueueAction>(null);
  const [error, setError] = useState<string | null>(null);
  const [expandedJobId, setExpandedJobId] = useState<number | null>(null);
  const [expandedJob, setExpandedJob] = useState<Job | null>(null);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [drawerError, setDrawerError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [reviewer, setReviewer] = useState("reviewer");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewAction, setReviewAction] = useState<ReviewAction>(null);

  async function load(includeFailed = showFailed, action: QueueAction = "refresh") {
    setBusyAction(action);
    setLoading(true);
    setError(null);
    try {
      const [loadedSetup, loadedJobs] = await Promise.all([
        getSetupStatus(),
        listJobs(includeFailed),
      ]);
      setSetup(loadedSetup);
      setJobs(loadedJobs);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load review jobs.");
    } finally {
      setLoading(false);
      setBusyAction(null);
    }
  }

  async function seedDemo() {
    setBusyAction("demo");
    setError(null);
    try {
      await createDemoJob();
      await new Promise((resolve) => setTimeout(resolve, 600));
      await load(showFailed, "demo");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create demo job.");
      setBusyAction(null);
    }
  }

  async function clearFailures() {
    setBusyAction("clear");
    setError(null);
    try {
      await clearFailedJobs();
      setShowFailed(false);
      await load(false, "clear");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to clear failed jobs.");
      setBusyAction(null);
    }
  }

  function toggleFailed() {
    const next = !showFailed;
    setShowFailed(next);
    load(next, "toggle");
  }

  async function toggleJobDrawer(job: Job) {
    if (expandedJobId === job.id) {
      setExpandedJobId(null);
      setExpandedJob(null);
      setDrawerError(null);
      return;
    }

    setExpandedJobId(job.id);
    setExpandedJob(null);
    setDrawerError(null);
    setDrawerLoading(true);
    try {
      const loaded = await getJob(String(job.id));
      setExpandedJob(loaded);
      setDraft(loaded.final_content || loaded.ai_patch || "");
      setReviewComment("");
    } catch (err) {
      setDrawerError(err instanceof Error ? err.message : "Unable to load job details.");
    } finally {
      setDrawerLoading(false);
    }
  }

  function replaceJob(updated: Job) {
    setJobs((current) =>
      current.map((job) => (job.id === updated.id ? { ...job, ...updated } : job))
    );
    setExpandedJob(updated);
    setDraft(updated.final_content || updated.ai_patch || draft);
  }

  async function approveExpandedJob() {
    if (!expandedJob || !draft.trim() || reviewAction) return;
    setReviewAction("approve");
    setDrawerError(null);
    try {
      const updated = await approveJob(
        expandedJob.id,
        draft,
        reviewer,
        reviewComment || undefined
      );
      replaceJob(updated);
    } catch (err) {
      setDrawerError(
        err instanceof Error ? err.message : "Unable to approve and publish this job."
      );
    } finally {
      setReviewAction(null);
    }
  }

  async function rejectExpandedJob() {
    if (!expandedJob || reviewAction) return;
    if (!reviewComment.trim()) {
      setDrawerError("Add a reviewer note before rejecting this draft.");
      return;
    }
    setReviewAction("reject");
    setDrawerError(null);
    try {
      const updated = await rejectJob(expandedJob.id, reviewer, reviewComment);
      replaceJob(updated);
    } catch (err) {
      setDrawerError(err instanceof Error ? err.message : "Unable to reject this job.");
    } finally {
      setReviewAction(null);
    }
  }

  useEffect(() => {
    load(false, null);
  }, []);

  const pendingCount = jobs.filter((job) => job.status === "awaiting_review").length;
  const publishedCount = jobs.filter((job) => job.status === "published").length;

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <section className="rounded-2xl border border-paper-border bg-paper-sheet p-6 shadow-sheet sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-moss">
                <Sparkles size={13} />
                Live Documentation Control Plane
              </p>
              <h1 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">
                Review Queue
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary sm:text-base">
                Merged GitHub pull requests arrive here as editable Gemini Markdown patches. Inspect the diff, adjust any line, and approve to publish straight to Notion.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => load(showFailed, "refresh")}
                disabled={Boolean(busyAction)}
                className="inline-flex items-center gap-2 rounded-full border border-paper-borderStrong bg-paper px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink disabled:opacity-50"
              >
                {busyAction === "refresh" ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <RefreshCw size={15} />
                )}
                Refresh
              </button>
              <button
                type="button"
                onClick={seedDemo}
                disabled={Boolean(busyAction)}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper-sheet transition-transform hover:bg-ink/90 active:scale-[0.98] disabled:opacity-50"
              >
                {busyAction === "demo" ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <FilePlus2 size={15} />
                )}
                Trigger Demo PR
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-paper-border pt-6 sm:max-w-md">
            <div className="rounded-xl border border-paper-border bg-paper px-4 py-3">
              <span className="block font-mono text-2xl font-semibold text-ink">
                {jobs.length}
              </span>
              <span className="text-xs text-ink-muted">Visible Jobs</span>
            </div>
            <div className="rounded-xl border border-moss-border bg-moss-soft/60 px-4 py-3">
              <span className="block font-mono text-2xl font-semibold text-moss">
                {pendingCount}
              </span>
              <span className="text-xs text-ink-muted">Awaiting Review</span>
            </div>
            <div className="rounded-xl border border-paper-border bg-paper px-4 py-3">
              <span className="block font-mono text-2xl font-semibold text-ink">
                {publishedCount}
              </span>
              <span className="text-xs text-ink-muted">Published</span>
            </div>
          </div>
        </section>

        {setup ? <SystemIntegrity setup={setup} /> : <SystemIntegritySkeleton />}

        <section className="rounded-2xl border border-paper-border bg-paper-sheet p-6 shadow-card">
          <div className="flex flex-col justify-between gap-4 border-b border-paper-border pb-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-serif text-3xl text-ink">Incoming Documentation Jobs</h2>
              <p className="mt-1 text-sm text-ink-muted">
                {showFailed
                  ? "Active and failed jobs are visible."
                  : "Failed jobs are hidden from the operating queue."}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={clearFailures}
                disabled={Boolean(busyAction)}
                className="inline-flex items-center gap-1.5 rounded-full border border-amberInk-border bg-amberInk-soft/60 px-4 py-2 text-xs font-medium text-amberInk transition-colors hover:bg-amberInk-soft disabled:opacity-50"
              >
                {busyAction === "clear" ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Trash2 size={14} />
                )}
                Clear failed
              </button>
              <button
                type="button"
                onClick={toggleFailed}
                disabled={Boolean(busyAction)}
                className="inline-flex items-center gap-1.5 rounded-full border border-paper-border bg-paper px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-ink disabled:opacity-50"
              >
                {showFailed ? "Hide failed" : "Show failed"}
              </button>
            </div>
          </div>

          {error && (
            <div className="mt-5 rounded-xl border border-amberInk-border bg-amberInk-soft/60 px-4 py-3 text-sm text-amberInk">
              {error}
            </div>
          )}

          {loading && (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-ink-muted">
              <Loader2 size={16} className="animate-spin" />
              Loading jobs from backend...
            </div>
          )}

          {!loading && jobs.length === 0 && (
            <div className="py-12 text-center">
              <p className="text-sm text-ink-secondary">
                No review jobs yet. Click <strong>Trigger Demo PR</strong> above or merge a mapped GitHub pull request to queue one.
              </p>
            </div>
          )}

          {!loading && jobs.length > 0 && (
            <div className="mt-4 divide-y divide-paper-border">
              {jobs.map((job) => {
                const isExpanded = expandedJobId === job.id;
                return (
                  <div key={job.id} className="py-2">
                    <button
                      type="button"
                      onClick={() => toggleJobDrawer(job)}
                      className={`flex w-full flex-col justify-between gap-3 rounded-xl px-4 py-3.5 text-left transition-colors sm:flex-row sm:items-center ${
                        isExpanded ? "bg-paper" : "hover:bg-paper/70"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <strong className="block truncate text-sm font-medium text-ink">
                          {job.pr_title}
                        </strong>
                        <span className="mt-0.5 block font-mono text-xs text-ink-muted">
                          {job.repo_full_name} #{job.pr_number} · {job.mapped_module || "Mapping pending"}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 self-start sm:self-center">
                        <StatusPill status={job.status} />
                        <span className="font-mono text-xs text-ink-muted">
                          {new Date(job.created_at).toLocaleDateString()}
                        </span>
                        <ChevronDown
                          size={16}
                          className={`text-ink-muted transition-transform ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        />
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="mt-2 rounded-2xl border border-paper-border bg-paper p-5">
                        {drawerLoading && (
                          <div className="flex items-center gap-2 py-6 text-sm text-ink-muted">
                            <Loader2 size={16} className="animate-spin" />
                            Loading Gemini analysis and pull request evidence...
                          </div>
                        )}

                        {drawerError && (
                          <div className="mb-4 rounded-xl border border-amberInk-border bg-amberInk-soft/60 px-4 py-3 text-sm text-amberInk">
                            {drawerError}
                          </div>
                        )}

                        {expandedJob && (
                          <div className="space-y-5">
                            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-paper-border pb-4">
                              <div className="max-w-2xl">
                                <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase text-moss">
                                  <Sparkles size={12} />
                                  Gemini Patch Brief
                                </p>
                                <h3 className="mt-1 font-serif text-2xl text-ink">
                                  {expandedJob.ai_summary || "Draft is still processing."}
                                </h3>
                                <p className="mt-1 text-sm text-ink-secondary">
                                  {expandedJob.reviewer_notes ||
                                    "No reviewer note has been generated yet."}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <Link
                                  href={`/jobs/${expandedJob.id}`}
                                  className="inline-flex items-center gap-1.5 rounded-full border border-paper-border bg-paper-sheet px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-ink"
                                >
                                  Full Workbench
                                  <ExternalLink size={12} />
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => toggleJobDrawer(job)}
                                  aria-label="Close drawer"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-paper-border bg-paper-sheet text-ink-muted hover:text-ink"
                                >
                                  <X size={15} />
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                              <input
                                value={reviewer}
                                onChange={(e) => setReviewer(e.target.value)}
                                aria-label="Reviewer"
                                placeholder="Reviewer name"
                                className="rounded-xl border border-paper-border bg-paper-sheet px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ink md:col-span-3"
                              />
                              <input
                                value={reviewComment}
                                onChange={(e) => setReviewComment(e.target.value)}
                                aria-label="Reviewer note"
                                placeholder="Reviewer note or rejection reason"
                                className="rounded-xl border border-paper-border bg-paper-sheet px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ink md:col-span-5"
                              />
                              <div className="flex items-center gap-2 md:col-span-4">
                                <button
                                  type="button"
                                  onClick={approveExpandedJob}
                                  disabled={!draft.trim() || Boolean(reviewAction)}
                                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-moss px-4 py-2.5 text-xs font-medium text-paper-sheet transition-colors hover:bg-moss-hover disabled:opacity-50"
                                >
                                  {reviewAction === "approve" ? (
                                    <Loader2 size={14} className="animate-spin" />
                                  ) : (
                                    <Send size={14} />
                                  )}
                                  {reviewAction === "approve" ? "Publishing" : "Approve"}
                                </button>
                                <button
                                  type="button"
                                  onClick={rejectExpandedJob}
                                  disabled={Boolean(reviewAction)}
                                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-amberInk-border bg-paper-sheet px-4 py-2.5 text-xs font-medium text-amberInk transition-colors hover:bg-amberInk-soft disabled:opacity-50"
                                >
                                  {reviewAction === "reject" ? (
                                    <Loader2 size={14} className="animate-spin" />
                                  ) : (
                                    <X size={14} />
                                  )}
                                  {reviewAction === "reject" ? "Rejecting" : "Reject"}
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                              <section className="rounded-xl border border-paper-border bg-paper-sheet p-4">
                                <div className="mb-2 flex items-center gap-2 font-mono text-xs font-medium text-ink">
                                  <FileText size={14} className="text-moss" />
                                  Proposed Markdown Patch
                                </div>
                                <textarea
                                  value={draft}
                                  onChange={(e) => setDraft(e.target.value)}
                                  rows={10}
                                  className="w-full rounded-lg border border-paper-border bg-paper p-3 font-mono text-xs leading-6 text-ink outline-none focus:border-ink"
                                />
                              </section>
                              <section className="rounded-xl border border-paper-border bg-paper-sheet p-4">
                                <div className="mb-2 flex items-center gap-2 font-mono text-xs font-medium text-ink">
                                  <Code2 size={14} className="text-amberInk" />
                                  Git Diff Evidence
                                </div>
                                <pre className="max-h-64 overflow-auto rounded-lg border border-paper-border bg-paper p-3 font-mono text-xs leading-6 text-ink-secondary">
                                  {expandedJob.diff || "Diff is not available for this job."}
                                </pre>
                              </section>
                            </div>

                            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                              <section className="rounded-xl border border-paper-border bg-paper-sheet p-4">
                                <div className="mb-2 flex items-center gap-2 font-mono text-xs font-medium text-ink">
                                  <Check size={14} className="text-moss" />
                                  Current Documentation
                                </div>
                                <pre className="max-h-48 overflow-auto rounded-lg border border-paper-border bg-paper p-3 font-mono text-xs leading-6 text-ink-secondary">
                                  {expandedJob.current_docs ||
                                    "Current Notion documentation has not been retrieved yet."}
                                </pre>
                              </section>
                              <section className="rounded-xl border border-paper-border bg-paper-sheet p-4">
                                <div className="mb-2 flex items-center gap-2 font-mono text-xs font-medium text-ink">
                                  <History size={14} className="text-ink-muted" />
                                  Audit Trail
                                </div>
                                <pre className="max-h-48 overflow-auto rounded-lg border border-paper-border bg-paper p-3 font-mono text-xs leading-6 text-ink-secondary">
                                  {(expandedJob.audit_logs || [])
                                    .map(
                                      (log) =>
                                        `${new Date(log.created_at).toLocaleString()} | ${log.action} | ${log.actor || ""} | ${log.comment || ""}`
                                    )
                                    .join("\n") || "No audit entries yet."}
                                </pre>
                              </section>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
