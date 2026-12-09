import { Activity, CheckCircle2, CircleAlert, Server } from "lucide-react";
import { SetupStatus } from "../lib/api";

type SystemIntegrityProps = {
  setup: SetupStatus;
};

export function SystemIntegrity({ setup }: SystemIntegrityProps) {
  const readyCount = setup.checks.filter((check) => check.configured).length;
  const totalCount = setup.checks.length;
  const integrity = totalCount === 0 ? 0 : Math.round((readyCount / totalCount) * 100);

  return (
    <section className="rounded-2xl border border-paper-border bg-paper-sheet p-6 shadow-card">
      <div className="flex flex-col justify-between gap-4 border-b border-paper-border pb-5 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
            System Integrity
          </p>
          <h2 className="mt-1 font-serif text-3xl text-ink">{integrity}% operational</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Live configuration state across LLM, Notion, GitHub webhooks, and module routing.
          </p>
        </div>
        <div
          className="inline-flex items-center gap-2.5 self-start rounded-full border border-moss-border bg-moss-soft px-4 py-2 font-mono text-sm font-medium text-moss sm:self-center"
          aria-label={`${readyCount} of ${totalCount} checks configured`}
        >
          <Activity size={16} />
          <span>
            {readyCount}/{totalCount} Ready
          </span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-paper-border bg-paper px-4 py-3">
          <span className="block font-mono text-[11px] uppercase text-ink-muted">Frontend</span>
          <strong className="mt-0.5 block truncate text-sm font-medium text-ink">
            {setup.deployment.frontend}
          </strong>
        </div>
        <div className="rounded-xl border border-paper-border bg-paper px-4 py-3">
          <span className="block font-mono text-[11px] uppercase text-ink-muted">Backend</span>
          <strong className="mt-0.5 block truncate text-sm font-medium text-ink">
            {setup.deployment.backend}
          </strong>
        </div>
        <div className="rounded-xl border border-paper-border bg-paper px-4 py-3">
          <span className="block font-mono text-[11px] uppercase text-ink-muted">Repository</span>
          <strong className="mt-0.5 block truncate text-sm font-medium text-ink">
            {setup.deployment.github_repo}
          </strong>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {setup.checks.map((check) => (
          <div
            key={check.id}
            className={`flex items-start gap-3 rounded-xl border p-3.5 ${
              check.configured
                ? "border-paper-border bg-paper-sheet"
                : "border-amberInk-border bg-amberInk-soft/40"
            }`}
          >
            <span
              className={`mt-0.5 shrink-0 ${
                check.configured ? "text-moss" : "text-amberInk"
              }`}
            >
              {check.configured ? <CheckCircle2 size={16} /> : <CircleAlert size={16} />}
            </span>
            <div className="min-w-0">
              <strong className="block text-sm font-medium text-ink">{check.label}</strong>
              <span
                title={check.detail}
                className="mt-0.5 block truncate font-mono text-xs text-ink-muted"
              >
                {check.detail}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center gap-2 border-t border-paper-border pt-4 text-xs text-ink-muted">
        <Server size={14} className="shrink-0 text-ink-muted" />
        <span>Production review jobs trigger automatically whenever a mapped GitHub PR merges.</span>
      </div>
    </section>
  );
}

export function SystemIntegritySkeleton() {
  return (
    <section className="rounded-2xl border border-paper-border bg-paper-sheet p-6 shadow-card">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
            System Integrity
          </p>
          <h2 className="mt-1 font-serif text-3xl text-ink">Syncing status...</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Checking backend configuration, database connectivity, and Notion routing.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-paper-border bg-paper px-4 py-2 font-mono text-xs text-ink-muted">
          <Activity size={15} />
          <span>...</span>
        </div>
      </div>
    </section>
  );
}
