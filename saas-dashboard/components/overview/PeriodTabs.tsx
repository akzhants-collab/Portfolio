import Link from "next/link";
import { PERIODS } from "@/lib/queries";
import type { Period } from "@/lib/database.types";

export function PeriodTabs({ active }: { active: Period }) {
  return (
    <nav aria-label="Period" className="flex rounded-full bg-black/15 p-[3px]">
      {PERIODS.map((p) => (
        <Link key={p.id} href={p.id === "30d" ? "/" : `/?period=${p.id}`} scroll={false} aria-label={p.long}
              aria-current={p.id === active ? "true" : undefined}
              className={`rounded-full px-2.5 py-1.5 text-xs sm:px-3 font-medium transition-colors
                ${p.id === active ? "bg-white/25 text-white" : "text-white/60 hover:text-white"}`}>
          {p.label}
        </Link>
      ))}
    </nav>
  );
}
