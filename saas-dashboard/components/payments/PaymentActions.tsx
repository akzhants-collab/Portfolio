"use client";

import { useActionState, useState } from "react";
import { paymentAction, type ActionState } from "@/app/actions/customers";

/** "Refund" for a paid payment, "Retry" for a failed one. Asks once before it changes anything. */
export function PaymentActions({ id, status, amount }: { id: string; status: string; amount: string }) {
  const [state, run, pending] = useActionState<ActionState, FormData>(paymentAction, {});
  const [asking, setAsking] = useState(false);
  const action = status === "paid" ? "refund" : status === "failed" ? "retry" : null;
  if (!action) return null;

  if (!asking) {
    return (
      <button type="button" onClick={() => setAsking(true)}
              className={`relative z-10 rounded-full px-3 py-1 text-xs font-medium ${action === "refund" ? "bg-black/25 text-[#ffb4ab] hover:bg-black/35" : "bg-white/14 hover:bg-white/22"}`}>
        {action === "refund" ? "Refund" : "Retry"}
      </button>
    );
  }
  return (
    <form action={run} className="relative z-10 flex flex-wrap items-center justify-end gap-1.5">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="action" value={action} />
      <span className="text-xs text-white/75">{action === "refund" ? `Refund ${amount}?` : `Charge ${amount} again?`}</span>
      <button disabled={pending} autoFocus
              className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60 ${action === "refund" ? "bg-[#ff453a] text-white" : "bg-white/90 text-neutral-900"}`}>
        {pending ? "…" : "Yes"}
      </button>
      <button type="button" onClick={() => setAsking(false)} disabled={pending} className="rounded-full bg-white/12 px-3 py-1 text-xs">No</button>
      {state.error && <span role="alert" className="w-full text-right text-xs text-bad">{state.error}</span>}
    </form>
  );
}
