const STYLES: Record<string, { text: string; cls: string }> = {
  paid: { text: "Paid", cls: "text-good" },
  failed: { text: "Failed", cls: "text-bad" },
  refunded: { text: "Refunded", cls: "text-warn" },
  active: { text: "Active", cls: "text-good" },
  trialing: { text: "Trial", cls: "text-warn" },
  past_due: { text: "Past due", cls: "text-bad" },
  canceled: { text: "Canceled", cls: "text-white/60" },
};

export function StatusBadge({ status }: { status: string }) {
  const s = STYLES[status] ?? { text: status, cls: "text-white/70" };
  return <span className={`chip ${s.cls}`}>{s.text}</span>;
}
