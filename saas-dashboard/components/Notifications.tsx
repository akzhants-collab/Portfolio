import { connection } from "next/server";
import { getAlerts } from "@/lib/queries";
import { money, shortDate } from "@/lib/format";
import { Icon } from "./icons";

/** Bell with failed payments from the last 7 days. Uses <details> so it works without JavaScript. */
export async function Notifications() {
  await connection();
  const alerts = await getAlerts(7).catch(() => []);
  return (
    <details className="group relative">
      <summary aria-label={`Notifications: ${alerts.length}`}
               className="relative grid size-10 cursor-pointer list-none place-items-center rounded-full bg-white/12 hover:bg-white/20 [&::-webkit-details-marker]:hidden">
        <Icon name="bell" width={18} height={18} />
        {alerts.length > 0 && <span className="absolute top-2 right-2.5 size-2 rounded-full bg-[#ff453a]" />}
      </summary>
      <div className="popover absolute right-0 z-40 mt-3 w-80 max-w-[calc(100vw-2rem)] rounded-3xl p-3 text-sm">
        <div className="px-2 pt-1 pb-2 font-semibold">Failed payments · last 7 days</div>
        {alerts.length === 0 && <p className="px-2 pb-2 text-white/60">Nothing needs attention.</p>}
        <ul>
          {alerts.map((a) => (
            <li key={a.id} className="flex items-center gap-3 rounded-2xl px-2 py-2 hover:bg-white/10">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-black/30 text-bad">
                <Icon name="alert" width={15} height={15} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate">{a.customer_name} · {a.company}</span>
                <span className="text-xs text-white/60">{money(a.amount_cents)} declined · {shortDate(a.created_at)}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
