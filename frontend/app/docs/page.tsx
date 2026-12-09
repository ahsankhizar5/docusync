import Link from "next/link";
import { ArrowRight, CheckCircle2, Terminal } from "lucide-react";
import { Footer } from "../../components/Footer";
import { Navbar } from "../../components/Navbar";

const ENV_VARS = [
  { name: "GITHUB_WEBHOOK_SECRET", scope: "Required", desc: "Shared HMAC-SHA256 secret configured in your GitHub repository webhook." },
  { name: "GITHUB_TOKEN", scope: "Required", desc: "Read-only token used to fetch pull request diffs and changed file lists." },
  { name: "GEMINI_API_KEY", scope: "Required", desc: "Google Gemini key used by backend/app/services/llm.py to draft Markdown patches." },
  { name: "NOTION_API_KEY", scope: "Required", desc: "Internal Notion integration token with read/write access to mapped pages." },
  { name: "DATABASE_URL", scope: "Production", desc: "Supabase PostgreSQL connection string (defaults to local SQLite in dev)." },
];

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />

      <main className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        <section className="rounded-2xl border border-paper-border bg-paper-sheet p-7 shadow-sheet sm:p-9">
          <p className="font-mono text-xs uppercase tracking-wider text-moss">
            Engineering Setup Guide
          </p>
          <h1 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">
            Wire GitHub webhooks to Notion in ten minutes.
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-secondary">
            DocuSync runs as a unified Vercel deployment with Next.js at the root and FastAPI mounted under /_backend, backed by Supabase PostgreSQL.
          </p>
        </section>

        <section className="space-y-4 rounded-2xl border border-paper-border bg-paper-sheet p-7 shadow-card">
          <h2 className="font-serif text-3xl text-ink">1. Configure the GitHub Webhook</h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            In your GitHub repository, open <strong>Settings &rarr; Webhooks &rarr; Add webhook</strong> and configure these exact fields:
          </p>
          <pre className="overflow-x-auto rounded-xl border border-paper-border bg-paper p-4 font-mono text-xs leading-6 text-ink">
{`Payload URL:  https://your-domain.vercel.app/_backend/webhooks/github
Content type: application/json
Secret:       <matches GITHUB_WEBHOOK_SECRET>
Events:       Pull requests only (DocuSync filters for merged: true)`}
          </pre>
        </section>

        <section id="mapping" className="space-y-4 rounded-2xl border border-paper-border bg-paper-sheet p-7 shadow-card">
          <h2 className="font-serif text-3xl text-ink">2. Map File Paths in module_mapping.json</h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Edit <code className="rounded bg-paper px-1.5 py-0.5 font-mono text-xs">config/module_mapping.json</code> to bind each service prefix to its exact Notion target page ID. DocuSync never guesses where to publish.
          </p>
          <pre className="overflow-x-auto rounded-xl border border-paper-border bg-paper p-4 font-mono text-xs leading-6 text-ink">
{`{
  "backend/": {
    "module": "Backend API",
    "notion_page_id": "your-backend-notion-page-id"
  },
  "frontend/": {
    "module": "Review Dashboard",
    "notion_page_id": "your-frontend-notion-page-id"
  },
  "docs/": {
    "module": "Architecture Notes",
    "notion_page_id": "your-docs-notion-page-id"
  }
}`}
          </pre>
        </section>

        <section className="space-y-4 rounded-2xl border border-paper-border bg-paper-sheet p-7 shadow-card">
          <h2 className="font-serif text-3xl text-ink">3. Environment Variables</h2>
          <div className="divide-y divide-paper-border rounded-xl border border-paper-border bg-paper">
            {ENV_VARS.map((item) => (
              <div key={item.name} className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-center">
                <div>
                  <code className="font-mono text-xs font-semibold text-ink">{item.name}</code>
                  <p className="mt-1 text-xs text-ink-secondary">{item.desc}</p>
                </div>
                <span className="self-start rounded-full border border-moss-border bg-moss-soft px-2.5 py-0.5 font-mono text-[11px] text-moss sm:self-center">
                  {item.scope}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-paper-border bg-paper-sheet p-7 shadow-card">
          <div className="flex items-center gap-2 font-mono text-xs text-moss">
            <Terminal size={14} />
            Local Verification
          </div>
          <h2 className="font-serif text-3xl text-ink">4. Run All 9 Backend Pytest Suites</h2>
          <pre className="overflow-x-auto rounded-xl border border-paper-border bg-paper p-4 font-mono text-xs leading-6 text-ink">
{`cd backend
python -m venv .venv
pip install -r requirements.txt
pytest -v`}
          </pre>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-paper-border pt-5">
            <span className="inline-flex items-center gap-2 text-sm text-ink-secondary">
              <CheckCircle2 size={16} className="text-moss" />
              Want to verify the live review workflow first?
            </span>
            <Link
              href="/console"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper-sheet transition-transform hover:bg-ink/90 active:scale-[0.98]"
            >
              Open Live Console
              <ArrowRight size={15} />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
