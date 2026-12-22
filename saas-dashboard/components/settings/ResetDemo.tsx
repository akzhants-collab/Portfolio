"use client";

import { useActionState, useState } from "react";
import { resetDemo, type ActionState } from "@/app/actions/customers";

export function ResetDemo() {
  const [state, run, pending] = useActionState<ActionState, FormData>(resetDemo, {});
  const [asking, setAsking] = useState(false);

  if (state.done && !pending) {
    return <p role="status" className="rounded-2xl bg-black/20 px-4 py-3 text-sm text-good">Done. The demo data was generated again up to today.</p>;
  }
  if (!asking) {
    return (
      <button type="button" onClick={() => setAsking(true)} className="rounded-full bg-white/14 px-4 py-2 text-sm font-medium hover:bg-white/22">
        Reset demo data
      </button>
    );
  }
  return (
    <form action={run} className="rounded-2xl bg-black/25 p-3.5">
      <p className="text-sm">Replace all customers, payments and revenue history with fresh demo data? Changes made by anyone will be lost.</p>
      {state.error && <p role="alert" className="mt-2 text-sm text-bad">{state.error}</p>}
      <div className="mt-3 flex gap-2">
        <button disabled={pending} autoFocus className="rounded-full bg-[#ff453a] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
          {pending ? "Resetting…" : "Reset demo data"}
        </button>
        <button type="button" onClick={() => setAsking(false)} disabled={pending} className="rounded-full bg-white/12 px-4 py-2 text-sm font-medium hover:bg-white/20">
          Keep as is
        </button>
      </div>
    </form>
  );
}
