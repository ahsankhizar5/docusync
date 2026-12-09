import { Footer } from "../../components/Footer";
import { Navbar } from "../../components/Navbar";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <article className="space-y-6 rounded-2xl border border-paper-border bg-paper-sheet p-7 shadow-sheet sm:p-10">
          <p className="font-mono text-xs uppercase tracking-wider text-moss">Legal</p>
          <h1 className="font-serif text-4xl text-ink">Privacy Policy</h1>
          <p className="text-sm leading-relaxed text-ink-secondary">
            DocuSync is an open-source, self-hostable developer tool released under the MIT License. When you deploy DocuSync on your own Vercel and Supabase accounts, all pull request diffs, Notion page content, and audit logs remain strictly inside your own infrastructure.
          </p>
          <h2 className="font-serif text-2xl text-ink">Public Demo Instance</h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            The public hosted console at docusynctech.vercel.app is intended for testing built-in synthetic pull request scenarios. Do not connect private production repositories or confidential credentials to the public demo deployment.
          </p>
          <h2 className="font-serif text-2xl text-ink">Webhook &amp; API Security</h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            GitHub webhook payloads are validated using HMAC-SHA256 signatures before job creation. No third-party analytics trackers or advertising cookies are loaded by the DocuSync frontend.
          </p>
        </article>
      </main>
      <Footer />
    </div>
  );
}
