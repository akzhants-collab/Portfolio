import Link from "next/link";

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2" aria-label="Velora home">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent-400 font-display text-lg font-bold text-ink-950 transition-transform group-hover:-rotate-6">
        V
      </span>
      <span className={`font-display text-xl font-semibold tracking-tight ${light ? "text-white" : "text-ink-950"}`}>
        Velora
      </span>
    </Link>
  );
}
