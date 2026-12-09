import { Footer } from "../../components/Footer";
import { Navbar } from "../../components/Navbar";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <article className="space-y-6 rounded-2xl border border-paper-border bg-paper-sheet p-7 shadow-sheet sm:p-10">
          <p className="font-mono text-xs uppercase tracking-wider text-moss">Legal</p>
          <h1 className="font-serif text-4xl text-ink">Terms of Service</h1>
          <p className="text-sm leading-relaxed text-ink-secondary">
            DocuSync is provided under the MIT License without warranty of any kind. You are free to inspect, modify, and self-host both the Next.js frontend and FastAPI backend for personal or commercial engineering workflows.
          </p>
          <h2 className="font-serif text-2xl text-ink">Human Review Responsibility</h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            DocuSync intentionally requires explicit human approval before publishing drafted documentation updates to Notion. Reviewers remain responsible for verifying technical accuracy before clicking Approve &amp; Publish.
          </p>
        </article>
      </main>
      <Footer />
    </div>
  );
}
