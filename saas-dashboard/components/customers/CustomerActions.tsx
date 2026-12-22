"use client";

import { useActionState, useState } from "react";
import { customerAction, type ActionState } from "@/app/actions/customers";
import type { SubscriptionStatus } from "@/lib/database.types";

type Action = "activate" | "cancel" | "reactivate" | "delete";

const LABELS: Record<Action, { button: string; confirm: string; danger?: boolean }> = {
  activate: { button: "Start paid plan", confirm: "Charge the first invoice now?" },
  cancel: { button: "Cancel subscription", confirm: "Cancel the subscription? MRR drops right away.", danger: true },
  reactivate: { button: "Reactivate", confirm: "Reactivate and charge the first invoice?" },
  delete: { button: "Delete customer", confirm: "Delete this customer and all their payments? This can't be undone.", danger: true },
};

/** Subscription buttons in the profile. Each one asks once before it changes anything. */
export function CustomerActions({ id, status, back, name }: { id: string; status: SubscriptionStatus; back: string; name: string }) {
  const [state, run, pending] = useActionState<ActionState, FormData>(customerAction, {});
  const [asking, setAsking] = useState<Action | null>(null);

  const actions: Action[] =
    status === "trialing" ? ["activate", "cancel", "delete"]
    : status === "canceled" ? ["reactivate", "delete"]
    : ["cancel", "delete"];

  if (asking) {
    const a = LABELS[asking];
    return (
      <form action={run} className="rounded-2xl bg-black/25 p-3.5">
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="action" value={asking} />
        <input type="hidden" name="back" value={back} />
        <p className="text-sm">{a.confirm}</p>
        <p className="mt-0.5 text-xs text-white/55">{name}</p>
        {state.error && <p role="alert" className="mt-2 text-sm text-bad">{state.error}</p>}
        <div className="mt-3 flex gap-2">
          <button disabled={pending} autoFocus
                  className={`rounded-full px-4 py-2 text-sm font-semibold disabled:opacity-60 ${a.danger ? "bg-[#ff453a] text-white hover:brightness-110" : "bg-white/90 text-neutral-900 hover:bg-white"}`}>
            {pending ? "Working…" : a.button}
          </button>
          <button type="button" onClick={() => setAsking(null)} disabled={pending}
                  className="rounded-full bg-white/12 px-4 py-2 text-sm font-medium hover:bg-white/20">
            Keep as is
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="flex flex-wrap gap-2 border-t border-white/10 pt-3">
      {actions.map((a) => (
        <button key={a} type="button" onClick={() => setAsking(a)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${LABELS[a].danger ? "bg-black/25 text-[#ffb4ab] hover:bg-black/35" : "bg-white/12 hover:bg-white/20"}`}>
          {LABELS[a].button}
        </button>
      ))}
    </div>
  );
}
