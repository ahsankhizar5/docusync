"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";

const NAV_LINKS = [
  { href: "/#overview", label: "Overview" },
  { href: "/#pipeline", label: "Pipeline" },
  { href: "/console", label: "Live Console" },
  { href: "/docs", label: "Setup Docs" },
  { href: "/about", label: "About" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-paper-border bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-ink transition-opacity hover:opacity-80"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink font-serif text-lg text-paper-sheet">
            D
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-ink">
            DocuSync
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm transition-colors ${
                  active
                    ? "font-medium text-ink"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <a
            href="https://github.com/ahsankhizar5/docusync"
            target="_blank"
            rel="noreferrer"
            className="text-sm text-ink-muted transition-colors hover:text-ink"
          >
            GitHub
          </a>
          <Link
            href="/console"
            className="inline-flex items-center justify-center rounded-full bg-ink px-5 py-2 text-sm font-medium text-paper-sheet transition-transform hover:bg-ink/90 active:scale-[0.98]"
          >
            Open Console
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-paper-border bg-paper-sheet text-ink md:hidden"
        >
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-paper-border bg-paper px-4 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-paper-subtle"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex items-center gap-3 border-t border-paper-border pt-3">
              <Link
                href="/console"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-full bg-ink px-4 py-2.5 text-center text-sm font-medium text-paper-sheet"
              >
                Open Console
              </Link>
              <a
                href="https://github.com/ahsankhizar5/docusync"
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-paper-border bg-paper-sheet px-4 py-2.5 text-sm font-medium text-ink"
              >
                GitHub
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
