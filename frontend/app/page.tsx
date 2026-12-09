import Link from "next/link";
import { ArrowRight, CheckCircle2, FileCode2, GitMerge, ShieldCheck, Terminal } from "lucide-react";
import { Footer } from "../components/Footer";
import { HeroReviewWorkbench } from "../components/HeroReviewWorkbench";
import { Navbar } from "../components/Navbar";
import { ScrollPipelineSection } from "../components/ScrollPipelineSection";

const PROOF_ITEMS = [
  {
    label: "HMAC-SHA256",
    title: "Signed GitHub Webhooks",
    detail: "Verifies X-Hub-Signature-256 on every request and processes merged pull requests only.",
    icon: ShieldCheck,
  },
  {
    label: "Human-in-the-Loop",
    title: "Editable Review Queue",
    detail: "Every Gemini draft lands in PostgreSQL with a full reviewer audit trail before publishing.",
    icon: CheckCircle2,
  },
  {
    label: "Path-Mapped",
    title: "Deterministic Routing",
    detail: "Matches changed file prefixes in module_mapping.json straight to exact Notion page targets.",
    icon: GitMerge,
  },
  {
    label: "9 Pytest Suites",
    title: "Verified FastAPI Core",
    detail: "Automated backend tests covering webhook signatures, Gemini retries, Notion blocks, and SQLAlchemy.",
    icon: Terminal,
  },
];

const DEPLOY_MODES = [
  {
    badge: "Try Right Now",
    title: "Live Interactive Demo",
    price: "Free in Browser",
    description:
      "Fire any of 5 realistic pull request scenarios from /console so you can inspect the diff, edit the Gemini draft, and test the approval loop yourself.",
    points: [
      "5 built-in PR scenarios via POST /_backend/api/demo/jobs",
      "Editable Markdown patch drawer & diff viewer",
      "Real PostgreSQL status transitions & audit logs",
    ],
    ctaLabel: "Open Live Review Console",
    ctaHref: "/console",
    highlight: true,
  },
  {
    badge: "MIT Open Source",
    title: "Self-Hosted Vercel Stack",
    price: "$0 License",
    description:
      "Deploy both Next.js (/) and FastAPI (/_backend) from a single vercel.json wired to Supabase PostgreSQL, Gemini, and your GitHub webhook.",
    points: [
      "Unified multi-service Vercel routing",
      "Zero vendor lock-in behind services/llm.py",
      "Environment health checks at /_backend/api/setup/status",
    ],
    ctaLabel: "Read Deployment Guide",
    ctaHref: "/docs",
    highlight: false,
  },
  {
    badge: "Local Engineering",
    title: "Local Python Dev",
    price: "FastAPI + SQLite",
    description:
      "Run FastAPI locally on port 8000 with SQLite or PostgreSQL and verify all 9 pytest suites before wiring up production GitHub webhooks.",
    points: [
      "Zero external database required for local testing",
      "Full respx mock coverage for GitHub, Gemini & Notion",
      "Deterministic module_mapping.json hot configuration",
    ],
    ctaLabel: "Inspect Source on GitHub",
    ctaHref: "https://github.com/ahsankhizar5/docusync",
    external: true,
    highlight: false,
  },
];

const FAQS = [
  {
    q: "Will DocuSync overwrite my Notion docs without asking?",
    a: "No, it never auto-publishes behind your back. Every AI draft lands in awaiting_review until a human reviews the diff, edits if needed, and clicks Approve.",
  },
  {
    q: "What happens if a PR only changes tests or is not merged?",
    a: "DocuSync ignores unmerged pull request events at the webhook edge, and you can reject any unnecessary draft with a one-line audit note.",
  },
  {
    q: "Can I swap Gemini for another LLM provider?",
    a: "Yes. LLM generation is isolated behind backend/app/services/llm.py and LLM_PROVIDER, so you are not locked to one model vendor.",
  },
  {
    q: "How do I map a monorepo with multiple services?",
    a: "Edit config/module_mapping.json with your path prefixes (backend/, frontend/, infra/) and each service's Notion page URL or ID.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />

      <main>
        <section className="paper-grain relative overflow-hidden pb-20 pt-14 sm:pb-24 sm:pt-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-6">
                <p className="inline-flex items-center gap-2 rounded-full border border-paper-border bg-paper-sheet px-3.5 py-1 font-mono text-xs text-ink-muted">
                  <FileCode2 size={13} className="text-moss" />
                  Open-Source GitHub to Notion Sync
                </p>

                <h1 className="mt-6 font-serif text-5xl leading-[1.02] tracking-tight text-ink sm:text-6xl lg:text-[70px]">
                  Keep Notion docs in sync with every merged PR.
                </h1>

                <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg">
                  We listen to signed GitHub merge webhooks, map your changed file paths to the right Notion page, and draft a scoped Markdown patch with Gemini. Review the diff and approve in one click before anything publishes.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <Link
                    href="/console"
                    className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-paper-sheet transition-transform hover:bg-ink/90 active:scale-[0.98]"
                  >
                    Open Live Review Console
                    <ArrowRight size={16} />
                  </Link>
                  <Link
                    href="/docs"
                    className="inline-flex items-center justify-center rounded-full border border-paper-borderStrong bg-paper-sheet px-6 py-3.5 text-sm font-medium text-ink transition-colors hover:border-ink/40"
                  >
                    Read Setup Docs
                  </Link>
                </div>

                <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-paper-border pt-6 font-mono text-xs text-ink-muted">
                  <span>HMAC-SHA256 Webhooks</span>
                  <span>Human Review Gate</span>
                  <span>9 Pytest Suites</span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <HeroReviewWorkbench />
              </div>
            </div>
          </div>
        </section>

        <section id="overview" className="border-t border-paper-border bg-paper-sheet/60 py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {PROOF_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-paper-border bg-paper-sheet p-5 shadow-card"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-medium text-moss">
                        {item.label}
                      </span>
                      <Icon size={16} className="text-ink-muted" />
                    </div>
                    <h2 className="mt-3 font-serif text-2xl text-ink">{item.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      {item.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-t border-paper-border py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-paper-border bg-paper-subtle/70 p-7 sm:p-8">
                <p className="font-mono text-xs uppercase tracking-wider text-amberInk">
                  Why Docs Drift
                </p>
                <h2 className="mt-2 font-serif text-3xl text-ink sm:text-4xl">
                  Code merges in seconds. Wikis rot for months.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-ink-secondary sm:text-base">
                  You ship three pull requests before lunch, and nobody wants to open Notion afterward to rewrite API notes by hand. Within a month, your team stops trusting the wiki altogether.
                </p>
              </div>

              <div className="rounded-2xl border border-moss-border bg-paper-sheet p-7 shadow-card sm:p-8">
                <p className="font-mono text-xs uppercase tracking-wider text-moss">
                  How DocuSync Fixes It
                </p>
                <h2 className="mt-2 font-serif text-3xl text-ink sm:text-4xl">
                  Targeted drafts, reviewed beside the exact git diff.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-ink-secondary sm:text-base">
                  We do not blindly overwrite your pages. Every merged PR queues a scoped Markdown draft next to the unified git diff so your reviewer can tweak a line, click Approve, and publish straight to Notion in ten seconds.
                </p>
              </div>
            </div>
          </div>
        </section>

        <ScrollPipelineSection />

        <section className="border-t border-paper-border bg-paper-sheet/60 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                Open Deployment
              </p>
              <h2 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">
                Test in the browser or self-host in minutes.
              </h2>
              <p className="mt-3 text-base text-ink-secondary">
                DocuSync is MIT licensed with no paywalled features. Run the hosted review demo right now or deploy your own private instance on Vercel and Supabase.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {DEPLOY_MODES.map((mode) => (
                <div
                  key={mode.title}
                  className={`flex flex-col justify-between rounded-2xl border p-6 ${
                    mode.highlight
                      ? "border-ink bg-paper-sheet shadow-sheet"
                      : "border-paper-border bg-paper-sheet shadow-card"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-moss">{mode.badge}</span>
                      <span className="rounded-full border border-paper-border bg-paper px-2.5 py-0.5 font-mono text-[11px] text-ink-muted">
                        {mode.price}
                      </span>
                    </div>
                    <h3 className="mt-3 font-serif text-3xl text-ink">{mode.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                      {mode.description}
                    </p>
                    <ul className="mt-5 space-y-2.5 border-t border-paper-border pt-5 text-sm text-ink-secondary">
                      {mode.points.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-moss" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7">
                    {mode.external ? (
                      <a
                        href={mode.ctaHref}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-paper-borderStrong bg-paper px-5 py-3 text-sm font-medium text-ink transition-colors hover:border-ink"
                      >
                        {mode.ctaLabel}
                      </a>
                    ) : (
                      <Link
                        href={mode.ctaHref}
                        className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition-transform active:scale-[0.98] ${
                          mode.highlight
                            ? "bg-ink text-paper-sheet hover:bg-ink/90"
                            : "border border-paper-borderStrong bg-paper text-ink hover:border-ink"
                        }`}
                      >
                        {mode.ctaLabel}
                        <ArrowRight size={15} />
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-paper-border py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                Common Questions
              </p>
              <h2 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">
                Built for skeptical engineering teams.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
              {FAQS.map((item) => (
                <div
                  key={item.q}
                  className="rounded-2xl border border-paper-border bg-paper-sheet p-6 shadow-card"
                >
                  <h3 className="font-serif text-2xl leading-snug text-ink">{item.q}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-paper-border py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-paper-border bg-paper-sheet p-8 shadow-sheet sm:flex-row sm:items-center sm:p-10">
              <div className="max-w-xl">
                <p className="font-mono text-xs uppercase tracking-wider text-moss">
                  Ready to inspect the live queue?
                </p>
                <h2 className="mt-2 font-serif text-3xl text-ink sm:text-4xl">
                  Trigger a demo PR and walk through the full review workbench.
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/console"
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper-sheet transition-transform hover:bg-ink/90 active:scale-[0.98]"
                >
                  Open Live Console
                  <ArrowRight size={15} />
                </Link>
                <Link
                  href="/docs"
                  className="inline-flex items-center justify-center rounded-full border border-paper-borderStrong bg-paper px-5 py-3 text-sm font-medium text-ink transition-colors hover:border-ink"
                >
                  Setup Docs
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
