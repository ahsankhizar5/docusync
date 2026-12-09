const STATUS_STYLES: Record<string, string> = {
  awaiting_review: "bg-moss-soft text-moss border-moss-border",
  published: "bg-moss text-paper-sheet border-moss",
  rejected: "bg-amberInk-soft text-amberInk border-amberInk-border",
  failed: "bg-amberInk-soft text-amberInk border-amberInk-border",
  processing: "bg-paper-subtle text-ink border-paper-borderStrong",
  queued: "bg-paper-subtle text-ink-secondary border-paper-border",
};

export function StatusPill({ status }: { status: string }) {
  const classes =
    STATUS_STYLES[status] || "bg-paper-subtle text-ink-secondary border-paper-border";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-tight ${classes}`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}
