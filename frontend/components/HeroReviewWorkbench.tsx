"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { useState } from "react";

type DemoScenario = {
  id: string;
  tabLabel: string;
  prTag: string;
  targetPage: string;
  confidence: string;
  diffLines: { type: "del" | "add" | "ctx"; text: string }[];
  notionHeading: string;
  notionBody: string;
};

const SCENARIOS: DemoScenario[] = [
  {
    id: "auth",
    tabLabel: "auth.py · #142",
    prTag: "PR #142 -> Backend API Docs",
    targetPage: "Backend API Docs",
    confidence: "0.94",
    diffLines: [
      { type: "del", text: "- token = create_reset_token(user)" },
      { type: "add", text: "+ token = create_reset_token(user, expires_in_minutes=15)" },
      { type: "add", text: "+ mark_reset_token_used(token)" },
    ],
    notionHeading: "Password Reset Token Expiry",
    notionBody:
      "Reset tokens expire strictly after 15 minutes and are invalidated immediately after use via mark_reset_token_used().",
  },
  {
    id: "jobs",
    tabLabel: "jobs.py · #143",
    prTag: "PR #143 -> Operations Runbook",
    targetPage: "Operations Runbook",
    confidence: "0.91",
    diffLines: [
      { type: "del", text: "- def reject_job(job_id: int):" },
      { type: "add", text: "+ def reject_job(job_id: int, reviewer: str, comment: str):" },
      { type: "add", text: "+     write_audit_log(job_id, 'rejected', reviewer, comment)" },
    ],
    notionHeading: "Rejection Audit Requirements",
    notionBody:
      "Every rejected draft now requires a reviewer name and written reason, stored permanently in the PostgreSQL audit_logs table.",
  },
  {
    id: "notion",
    tabLabel: "notion.py · #144",
    prTag: "PR #144 -> Notion Integration",
    targetPage: "Notion Integration",
    confidence: "0.89",
    diffLines: [
      { type: "del", text: "- append_blocks(page_id, raw_markdown)" },
      { type: "add", text: "+ blocks = markdown_to_notion_blocks(final_content)" },
      { type: "add", text: "+ publish_with_retry(page_id, blocks, max_retries=3)" },
    ],
    notionHeading: "Resilient Notion Block Publishing",
    notionBody:
      "Approved Markdown patches convert into structured Notion heading, paragraph, and code blocks with automatic retry on transient API errors.",
  },
];

export function HeroReviewWorkbench() {
  const [activeId, setActiveId] = useState<string>("auth");
  const [decision, setDecision] = useState<"idle" | "approved" | "rejected">("idle");

  const active = SCENARIOS.find((item) => item.id === activeId) || SCENARIOS[0];

  function selectScenario(id: string) {
    setActiveId(id);
    setDecision("idle");
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.48, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl border border-paper-border bg-paper-sheet p-5 shadow-sheet sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Sample pull requests">
          {SCENARIOS.map((item) => {
            const isSelected = item.id === active.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => selectScenario(item.id)}
                className={`relative rounded-full px-3 py-1.5 font-mono text-[11px] transition-colors ${
                  isSelected ? "text-paper-sheet" : "text-ink-muted hover:text-ink"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="hero-scenario-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-ink"
                  />
                )}
                <span className="relative z-10">{item.tabLabel}</span>
              </button>
            );
          })}
        </div>

        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${
            decision === "approved"
              ? "border-moss bg-moss text-paper-sheet"
              : decision === "rejected"
                ? "border-amberInk-border bg-amberInk-soft text-amberInk"
                : "border-moss-border bg-moss-soft text-moss"
          }`}
        >
          {decision === "approved"
            ? "published"
            : decision === "rejected"
              ? "rejected"
              : "awaiting_review"}
        </span>
      </div>

      <div className="mb-3 flex items-center justify-between gap-2 border-t border-paper-border pt-3">
        <span className="font-mono text-xs font-medium text-ink">{active.prTag}</span>
        <span className="font-mono text-[11px] text-ink-muted">HMAC-SHA256</span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="overflow-x-auto rounded-xl border border-paper-border bg-paper px-4 py-3.5 font-mono text-xs leading-6">
            {active.diffLines.map((line, index) => (
              <div
                key={index}
                className={
                  line.type === "del"
                    ? "text-amberInk"
                    : line.type === "add"
                      ? "text-moss"
                      : "text-ink-secondary"
                }
              >
                {line.text}
              </div>
            ))}
          </div>

          <div className="relative my-3.5 flex items-center gap-3">
            <div className="relative h-px flex-1 overflow-hidden bg-paper-border">
              <span className="animate-packet absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-moss to-transparent" />
            </div>
            <span className="font-mono text-[11px] text-ink-muted">
              Gemini · {active.confidence} confidence
            </span>
            <div className="relative h-px flex-1 overflow-hidden bg-paper-border">
              <span className="animate-packet absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-moss to-transparent" />
            </div>
          </div>

          <div className="rounded-xl border border-paper-border bg-paper-sheet p-4">
            <p className="font-mono text-[11px] text-ink-muted">
              Proposed Notion Update ({active.targetPage})
            </p>
            <h2 className="mt-1.5 font-serif text-2xl leading-tight text-ink sm:text-[26px]">
              {active.notionHeading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              {active.notionBody}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        {decision === "idle" ? (
          <>
            <span className="font-mono text-[11px] text-ink-muted">
              Interactive preview · try an action
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setDecision("rejected")}
                className="rounded-full border border-paper-border bg-paper-sheet px-4 py-2 text-xs font-medium text-ink-secondary transition-colors hover:border-paper-borderStrong hover:text-ink active:scale-[0.98]"
              >
                Reject with Note
              </button>
              <button
                type="button"
                onClick={() => setDecision("approved")}
                className="inline-flex items-center gap-1.5 rounded-full bg-moss px-4 py-2 text-xs font-medium text-paper-sheet transition-colors hover:bg-moss-hover active:scale-[0.98]"
              >
                <Check size={14} />
                Approve &amp; Publish
              </button>
            </div>
          </>
        ) : (
          <div className="flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border border-paper-border bg-paper px-3.5 py-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-ink">
              {decision === "approved" ? (
                <>
                  <Check size={14} className="text-moss" />
                  Published to {active.targetPage} &amp; logged to audit trail.
                </>
              ) : (
                <>
                  <X size={14} className="text-amberInk" />
                  Draft rejected. Notion page stayed untouched.
                </>
              )}
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDecision("idle")}
                className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-muted transition-colors hover:text-ink"
              >
                <RotateCcw size={12} />
                Reset
              </button>
              <Link
                href="/console"
                className="inline-flex items-center gap-1 font-medium text-moss transition-colors hover:text-moss-hover"
              >
                Run live job
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
