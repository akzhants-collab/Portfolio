import Link from "next/link";
import type { PaymentFeedItem } from "@/lib/database.types";
import { money, shortDate } from "@/lib/format";
import { Avatar } from "../Avatar";
import { StatusBadge } from "../StatusBadge";
import { Icon } from "../icons";

export function RecentPayments({ payments }: { payments: PaymentFeedItem[] }) {
  return (
    <div className="card p-4 sm:px-5">
      <div className="mb-1 flex items-center">
        <h2 className="text-[15px] font-semibold">Recent transactions</h2>
        <Link href="/payments" className="ml-auto flex items-center text-sm text-white/80 hover:text-white">
          View all <Icon name="chevron" width={16} height={16} />
        </Link>
      </div>
      <ul>
        {payments.map((p) => (
          <li key={p.id} className="flex items-center gap-3 border-b border-white/12 py-2.5 last:border-0">
            <Avatar name={p.customer_name} src={p.avatar_url} />
            <div className="min-w-0 flex-1">
              <div className="truncate">{p.customer_name}</div>
              <div className="truncate text-xs text-white/60">{p.company}</div>
            </div>
            <span className="hidden w-24 text-sm text-white/65 md:block">{p.plan_name}</span>
            <span className="hidden w-24 font-mono text-xs text-white/55 xl:block">{p.invoice_number}</span>
            <b className="w-20 text-right sm:w-24">{money(p.amount_cents)}</b>
            <span className="hidden w-20 sm:block"><StatusBadge status={p.status} /></span>
            <span className="hidden w-14 text-right text-sm text-white/60 sm:block">{shortDate(p.created_at)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
