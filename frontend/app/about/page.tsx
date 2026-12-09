import Link from "next/link";
import { ArrowRight, Github } from "lucide-react";
import { Footer } from "../../components/Footer";
import { Navbar } from "../../components/Navbar";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />

      <main className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
        <section className="rounded-2xl border border-paper-border bg-paper-sheet p-7 shadow-sheet sm:p-10">
          <p className="font-mono text-xs uppercase tracking-wider text-moss">About DocuSync</p>
          <h1 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">
            Built so engineers never have to choose between shipping fast and keeping docs honest.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-secondary">
            DocuSync was built by Ahsan Khizar as an open-source engineering workflow tool to bridge GitHub pull requests and Notion team workspaces without letting an AI silently overwrite production documentation.
          </p>
          <p className="mt-4 text-base leading-relaxed text-ink-secondary">
            Instead of opaque autonomous bots, every pull request merge is authenticated with HMAC-SHA256, deterministically mapped through JSON prefix rules, summarized by Gemini into a focused Markdown patch, and held in PostgreSQL until a human reviewer approves or rejects it.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-paper-border pt-6">
            <Link
              href="/console"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper-sheet transition-transform hover:bg-ink/90 active:scale-[0.98]"
            >
              Explore Live Console
              <ArrowRight size={15} />
            </Link>
            <a
              href="https://github.com/ahsankhizar5/docusync"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-paper-borderStrong bg-paper px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink"
            >
              <Github size={15} />
              View on GitHub
            </a>
            <a
              href="https://ahsankhizar.me"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-paper-border bg-paper-sheet px-5 py-2.5 text-sm font-medium text-ink-secondary transition-colors hover:border-ink hover:text-ink"
            >
              ahsankhizar.me
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
