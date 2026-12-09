"use client";

import Link from "next/link";
import { ArrowLeft, Check, CheckCircle2, Loader2, Send, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Footer } from "../../../components/Footer";
import { Navbar } from "../../../components/Navbar";
import { StatusPill } from "../../../components/status-pill";
import { approveJob, getJob, Job, rejectJob } from "../../../lib/api";

export default function JobDetailPage({ params }: { params: { id: string } }) {
  const [job, setJob] = useState<Job | null>(null);
  const [draft, setDraft] = useState("");
  const [reviewer, setReviewer] = useState("reviewer");
  const [comment, setComment] = useState("");
  const [busyAction, setBusyAction] = useState<"approve" | "reject" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setError(null);
    try {
      const loaded = await getJob(params.id);
      setJob(loaded);
      setDraft(loaded.final_content || loaded.ai_patch || "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load job.");
    }
  }

  async function approve() {
    if (!job || busyAction) return;
    setBusyAction("approve");
    setError(null);
    try {
      const updated = await approveJob(job.id, draft, reviewer, comment || undefined);
      setJob(updated);
      setDraft(updated.final_content || updated.ai_patch || draft);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to approve and publish.");
    } finally {
      setBusyAction(null);
    }
  }

  async function reject() {
    if (!job || busyAction) return;
    if (!comment.trim()) {
      setError("Add a short reviewer note before rejecting this draft.");
      return;
    }
    setBusyAction("reject");
    setError(null);
    try {
      const updated = await rejectJob(job.id, reviewer, comment);
      setJob(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to reject draft.");
    } finally {
      setBusyAction(null);
    }
  }

  useEffect(() => {
    load();
  }, [params.id]);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/console"
            className="inline-flex items-center gap-2 rounded-full border border-paper-border bg-paper-sheet px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-ink"
          >
            <ArrowLeft size={14} />
            Back to Review Queue
          </Link>
          {job && <StatusPill status={job.status} />}
        </div>

        {error && (
          <div className="rounded-xl border border-amberInk-border bg-amberInk-soft/60 px-4 py-3 text-sm text-amberInk">
            {error}
          </div>
        )}

        {!job && !error && (
          <div className="flex items-center gap-2 rounded-2xl border border-paper-border bg-paper-sheet p-8 text-sm text-ink-muted">
            <Loader2 size={16} className="animate-spin" />
            Loading pull request review workbench...
          </div>
        )}

        {job && (
          <>
            <section className="rounded-2xl border border-paper-border bg-paper-sheet p-6 shadow-sheet sm:p-8">
              <p className="font-mono text-xs uppercase tracking-wider text-moss">
                {job.repo_full_name} #{job.pr_number}
              </p>
              <h1 className="mt-2 font-serif text-4xl text-ink">{job.pr_title}</h1>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-secondary sm:text-base">
                {job.ai_summary ||
                  "DocuSync is preparing reviewer-ready documentation from the pull request evidence."}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 border-t border-paper-border pt-6 md:grid-cols-12">
                <input
                  value={reviewer}
                  onChange={(e) => setReviewer(e.target.value)}
                  aria-label="Reviewer"
                  className="rounded-xl border border-paper-border bg-paper px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ink md:col-span-3"
                />
                <input
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  aria-label="Reviewer note"
                  placeholder="Reviewer note or rejection reason"
                  className="rounded-xl border border-paper-border bg-paper px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ink md:col-span-5"
                />
                <div className="flex items-center gap-2 md:col-span-4">
                  <button
                    type="button"
                    onClick={approve}
                    disabled={!draft.trim() || Boolean(busyAction)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-moss px-4 py-2.5 text-xs font-medium text-paper-sheet transition-colors hover:bg-moss-hover disabled:opacity-50"
                  >
                    {busyAction === "approve" ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Send size={15} />
                    )}
                    {busyAction === "approve" ? "Publishing" : "Approve & Publish"}
                  </button>
                  <button
                    type="button"
                    onClick={reject}
                    disabled={Boolean(busyAction)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-amberInk-border bg-paper-sheet px-4 py-2.5 text-xs font-medium text-amberInk transition-colors hover:bg-amberInk-soft disabled:opacity-50"
                  >
                    {busyAction === "reject" ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <X size={15} />
                    )}
                    {busyAction === "reject" ? "Rejecting" : "Reject"}
                  </button>
                </div>
              </div>
            </section>

            <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-paper-border bg-paper-sheet p-4">
                <span className="block font-mono text-[11px] uppercase text-ink-muted">Module</span>
                <strong className="mt-1 block text-sm font-medium text-ink">
                  {job.mapped_module || "Pending"}
                </strong>
              </div>
              <div className="rounded-xl border border-paper-border bg-paper-sheet p-4">
                <span className="block font-mono text-[11px] uppercase text-ink-muted">
                  Confidence
                </span>
                <strong className="mt-1 block text-sm font-medium text-ink">
                  {typeof job.ai_confidence === "number"
                    ? `${Math.round(job.ai_confidence * 100)}%`
                    : "Pending"}
                </strong>
              </div>
              <div className="rounded-xl border border-paper-border bg-paper-sheet p-4">
                <span className="block font-mono text-[11px] uppercase text-ink-muted">
                  Changed Files
                </span>
                <strong className="mt-1 block text-sm font-medium text-ink">
                  {job.changed_files?.length || 0}
                </strong>
              </div>
              <div className="rounded-xl border border-paper-border bg-paper-sheet p-4">
                <span className="block font-mono text-[11px] uppercase text-ink-muted">
                  Notion Target
                </span>
                <strong className="mt-1 block truncate font-mono text-xs font-medium text-ink">
                  {job.notion_target_id || "Pending"}
                </strong>
              </div>
            </section>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <section className="rounded-2xl border border-paper-border bg-paper-sheet p-6 shadow-card">
                <h2 className="font-serif text-2xl text-ink">Current Documentation</h2>
                <p className="mt-1 text-xs text-ink-muted">
                  Source content from the mapped Notion page.
                </p>
                <pre className="mt-4 max-h-96 overflow-auto rounded-xl border border-paper-border bg-paper p-4 font-mono text-xs leading-6 text-ink-secondary">
                  {job.current_docs || "Documentation has not been retrieved yet."}
                </pre>
              </section>

              <section className="rounded-2xl border border-paper-border bg-paper-sheet p-6 shadow-card">
                <h2 className="font-serif text-2xl text-ink">Proposed Update</h2>
                <p className="mt-1 text-xs text-ink-muted">
                  Reviewer-editable Markdown before publishing to Notion.
                </p>
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  rows={14}
                  className="mt-4 w-full rounded-xl border border-paper-border bg-paper p-4 font-mono text-xs leading-6 text-ink outline-none focus:border-ink"
                />
              </section>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <section className="rounded-2xl border border-paper-border bg-paper-sheet p-6 shadow-card">
                <h3 className="font-serif text-2xl text-ink">Pull Request Evidence</h3>
                <p className="mt-1 text-sm text-ink-secondary">
                  {job.pr_body || "No pull request description provided."}
                </p>
                <pre className="mt-4 max-h-80 overflow-auto rounded-xl border border-paper-border bg-paper p-4 font-mono text-xs leading-6 text-ink-secondary">
                  {job.diff || "Diff has not been loaded yet."}
                </pre>
              </section>

              <section className="rounded-2xl border border-paper-border bg-paper-sheet p-6 shadow-card">
                <h3 className="font-serif text-2xl text-ink">Reviewer Notes &amp; Audit Trail</h3>
                <p className="mt-2 text-sm text-ink-secondary">
                  {job.reviewer_notes || "No model note was provided."}
                </p>
                <pre className="mt-4 max-h-72 overflow-auto rounded-xl border border-paper-border bg-paper p-4 font-mono text-xs leading-6 text-ink-secondary">
                  {(job.audit_logs || [])
                    .map(
                      (log) =>
                        `${log.created_at} | ${log.action} | ${log.actor || ""} | ${log.comment || ""}`
                    )
                    .join("\n") || "No audit entries yet."}
                </pre>
              </section>
            </div>

            {job.status === "published" && (
              <div className="flex items-center gap-2 rounded-2xl border border-moss-border bg-moss-soft px-5 py-4 text-sm font-medium text-moss">
                <CheckCircle2 size={18} />
                Published to Notion at {job.published_at}.
              </div>
            )}

            {job.status === "rejected" && (
              <div className="flex items-center gap-2 rounded-2xl border border-amberInk-border bg-amberInk-soft px-5 py-4 text-sm font-medium text-amberInk">
                <X size={18} />
                Draft rejected. The audit trail preserves the reviewer reason.
              </div>
            )}

            {job.status === "published" && (
              <div className="flex items-center gap-2 rounded-2xl border border-paper-border bg-paper-sheet px-5 py-4 text-sm text-ink-secondary">
                <Check size={16} className="text-moss" />
                This documentation review job is complete.
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
