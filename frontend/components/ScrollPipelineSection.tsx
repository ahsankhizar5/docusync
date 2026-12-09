"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";

const STAGES = [
  {
    number: "01",
    title: "Signed GitHub Webhook Intake",
    summary:
      "When a pull request closes with merged set to true, FastAPI verifies X-Hub-Signature-256, pulls the unified diff and changed file list, and persists a queued job in Supabase PostgreSQL.",
    endpoint: "POST /_backend/webhooks/github",
    snippet: `x-hub-signature-256: sha256=8f92e...a14c
event: pull_request (action: closed, merged: true)
changed_files: ["backend/app/services/auth.py"]
-> 200 OK { "accepted": true, "job_id": 42 }`,
  },
  {
    number: "02",
    title: "Deterministic Module Mapping",
    summary:
      "Instead of guessing where docs live, module_mapping.json matches changed file prefixes (backend/, frontend/, docs/) to the exact Notion target page and fetches the live Markdown content.",
    endpoint: "config/module_mapping.json",
    snippet: `{
  "backend/": {
    "module": "Backend API",
    "notion_page_id": "2a4e8c...9f1b"
  },
  "frontend/": {
    "module": "Web Dashboard",
    "notion_page_id": "7d1c3a...4e20"
  }
}`,
  },
  {
    number: "03",
    title: "Gemini Patch Generation with Retries",
    summary:
      "Our LLM service compares the live Notion page against the PR diff, respects Retry-After headers on transient failures, clamps confidence scores, and saves a concise summary plus ready-to-review Markdown patch.",
    endpoint: "backend/app/services/llm.py",
    snippet: `{
  "summary": "Document 15-minute password reset expiry",
  "confidence": 0.94,
  "reviewer_notes": "Check token table schema note",
  "status": "awaiting_review"
}`,
  },
  {
    number: "04",
    title: "One-Click Human Review & Notion Publish",
    summary:
      "Open /console to edit the proposed patch side by side with the git diff. Approve publishes straight back to Notion and logs the reviewer; Reject records your note in the audit trail without touching production docs.",
    endpoint: "POST /_backend/api/jobs/42/approve",
    snippet: `audit_logs += {
  action: "published",
  actor: "ahsan.khizar",
  notion_blocks_written: 6,
  status: "published"
}`,
  },
];

export function ScrollPipelineSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 75%", "end 60%"],
  });

  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0.08, 1]);

  return (
    <section
      id="pipeline"
      ref={sectionRef}
      className="border-t border-paper-border py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
            How DocuSync Works
          </p>
          <h2 className="mt-2 font-serif text-4xl leading-tight text-ink sm:text-5xl">
            Four deterministic stages from merged PR to approved Notion block.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-secondary">
            Every step is logged in PostgreSQL, covered by pytest, and gated before a single word touches your team workspace.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="relative space-y-5 lg:col-span-7">
            <div
              aria-hidden="true"
              className="absolute bottom-4 left-4 top-4 hidden w-px bg-paper-border sm:block"
            >
              <motion.div
                style={{ scaleY: lineScaleY, transformOrigin: "top" }}
                className="h-full w-full bg-moss"
              />
            </div>

            {STAGES.map((stage, index) => {
              const isActive = activeIndex === index;
              return (
                <motion.button
                  key={stage.number}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  onMouseEnter={() => setActiveIndex(index)}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.36, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  className={`relative block w-full rounded-2xl border p-5 text-left transition-colors sm:pl-14 ${
                    isActive
                      ? "border-ink/30 bg-paper-sheet shadow-card"
                      : "border-paper-border bg-paper-sheet/70 hover:border-paper-borderStrong hover:bg-paper-sheet"
                  }`}
                >
                  <span
                    className={`mb-2 inline-flex h-7 w-7 items-center justify-center rounded-full border font-mono text-xs sm:absolute sm:left-0.5 sm:top-5 sm:mb-0 ${
                      isActive
                        ? "border-moss bg-moss text-paper-sheet"
                        : "border-paper-borderStrong bg-paper text-ink-muted"
                    }`}
                  >
                    {stage.number}
                  </span>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-serif text-2xl text-ink">{stage.title}</h3>
                    <span className="font-mono text-[11px] text-ink-muted">{stage.endpoint}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {stage.summary}
                  </p>
                </motion.button>
              );
            })}
          </div>

          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <div className="rounded-2xl border border-paper-border bg-paper-sheet p-5 shadow-sheet">
              <div className="flex items-center justify-between border-b border-paper-border pb-3">
                <span className="font-mono text-xs font-medium text-ink">
                  Stage {STAGES[activeIndex].number} Payload
                </span>
                <span className="rounded-full border border-moss-border bg-moss-soft px-2.5 py-0.5 font-mono text-[11px] text-moss">
                  Live Contract
                </span>
              </div>
              <p className="mt-3 font-mono text-xs text-ink-muted">
                {STAGES[activeIndex].endpoint}
              </p>
              <pre className="mt-3 overflow-x-auto rounded-xl border border-paper-border bg-paper p-4 font-mono text-xs leading-6 text-ink">
                {STAGES[activeIndex].snippet}
              </pre>
              <div className="mt-4 flex items-center justify-between text-xs text-ink-muted">
                <span>Deterministic routing · Zero silent overwrites</span>
                <span className="font-mono">{activeIndex + 1} / 4</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
