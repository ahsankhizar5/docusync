import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-paper-border bg-paper-subtle/60">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5 text-ink">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink font-serif text-lg text-paper-sheet">
                D
              </span>
              <span className="text-[15px] font-semibold tracking-tight">DocuSync</span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-ink-muted">
              Open-source GitHub to Notion documentation sync with deterministic file routing, Gemini patch drafts, and one-click human approval.
            </p>
            <p className="font-mono text-xs text-ink-muted">MIT License · FastAPI + Next.js</p>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-wider text-ink-muted">Product</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/#overview" className="text-ink-secondary transition-colors hover:text-ink">
                  Overview
                </Link>
              </li>
              <li>
                <Link href="/#pipeline" className="text-ink-secondary transition-colors hover:text-ink">
                  Sync Pipeline
                </Link>
              </li>
              <li>
                <Link href="/console" className="text-ink-secondary transition-colors hover:text-ink">
                  Live Review Console
                </Link>
              </li>
              <li>
                <Link href="/docs" className="text-ink-secondary transition-colors hover:text-ink">
                  Setup & Webhook Docs
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-wider text-ink-muted">Engineering</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href="https://github.com/ahsankhizar5/docusync"
                  target="_blank"
                  rel="noreferrer"
                  className="text-ink-secondary transition-colors hover:text-ink"
                >
                  GitHub Repository
                </a>
              </li>
              <li>
                <Link href="/docs#mapping" className="text-ink-secondary transition-colors hover:text-ink">
                  module_mapping.json
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-ink-secondary transition-colors hover:text-ink">
                  About DocuSync
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-ink-secondary transition-colors hover:text-ink">
                  Contact & Feedback
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-wider text-ink-muted">Legal & Author</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/privacy" className="text-ink-secondary transition-colors hover:text-ink">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-ink-secondary transition-colors hover:text-ink">
                  Terms of Service
                </Link>
              </li>
              <li>
                <a
                  href="https://ahsankhizar.me"
                  target="_blank"
                  rel="noreferrer"
                  className="text-ink-secondary transition-colors hover:text-ink"
                >
                  ahsankhizar.me
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/ahsankhizar5/docusync/issues"
                  target="_blank"
                  rel="noreferrer"
                  className="text-ink-secondary transition-colors hover:text-ink"
                >
                  Report an Issue
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-paper-border pt-6 text-xs text-ink-muted sm:flex-row sm:items-center">
          <p>Built by Ahsan Khizar. Open source under the MIT License.</p>
          <p className="font-mono">HMAC-SHA256 Verified · Human-in-the-Loop Publishing</p>
        </div>
      </div>
    </footer>
  );
}
