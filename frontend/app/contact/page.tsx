"use client";

import { CheckCircle2, Github, Mail, Send } from "lucide-react";
import { FormEvent, useState } from "react";
import { Footer } from "../../components/Footer";
import { Navbar } from "../../components/Navbar";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />

      <main className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
        <section className="rounded-2xl border border-paper-border bg-paper-sheet p-7 shadow-sheet sm:p-10">
          <p className="font-mono text-xs uppercase tracking-wider text-moss">Contact & Support</p>
          <h1 className="mt-2 font-serif text-4xl text-ink sm:text-5xl">
            Questions about self-hosting or webhook routing?
          </h1>
          <p className="mt-3 text-base leading-relaxed text-ink-secondary">
            Open an issue on GitHub for bug reports and feature requests, or leave a note below to connect directly with Ahsan Khizar.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="https://github.com/ahsankhizar5/docusync/issues"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-paper-borderStrong bg-paper px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-ink"
            >
              <Github size={14} />
              GitHub Issues
            </a>
            <a
              href="https://ahsankhizar.me"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-paper-border bg-paper px-4 py-2 text-xs font-medium text-ink-secondary transition-colors hover:border-ink hover:text-ink"
            >
              <Mail size={14} />
              ahsankhizar.me
            </a>
          </div>

          {submitted ? (
            <div className="mt-8 flex items-start gap-3 rounded-2xl border border-moss-border bg-moss-soft p-5 text-sm text-moss">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              <div>
                <strong className="block font-medium">Note recorded locally.</strong>
                <p className="mt-1 text-ink-secondary">
                  For fastest engineering follow-up on DocuSync, please also open a thread on GitHub Issues with your repository details.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 space-y-4 border-t border-paper-border pt-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block font-mono text-xs text-ink-muted">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1.5 w-full rounded-xl border border-paper-border bg-paper px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ink"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block font-mono text-xs text-ink-muted">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="mt-1.5 w-full rounded-xl border border-paper-border bg-paper px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ink"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="contact-message" className="block font-mono text-xs text-ink-muted">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your stack, webhook setup, or question..."
                  className="mt-1.5 w-full rounded-xl border border-paper-border bg-paper px-3.5 py-2.5 text-sm text-ink outline-none focus:border-ink"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-2.5 text-sm font-medium text-paper-sheet transition-transform hover:bg-ink/90 active:scale-[0.98]"
              >
                <Send size={14} />
                Send Message
              </button>
            </form>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
