"use client";

import { useActionState } from "react";
import { signIn, type AuthState } from "@/app/actions/auth";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/demo";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(signIn, {});
  return (
    <form action={action} className="card space-y-4 p-6">
      <input type="hidden" name="next" value={next} />
      <label className="block text-sm">
        <span className="mb-1.5 block text-white/70">Email</span>
        <input name="email" type="email" required autoComplete="email" defaultValue={DEMO_EMAIL}
               className="well w-full rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-white/40" />
      </label>
      <label className="block text-sm">
        <span className="mb-1.5 block text-white/70">Password</span>
        <input name="password" type="password" required autoComplete="current-password" defaultValue={DEMO_PASSWORD}
               className="well w-full rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-white/40" />
      </label>
      {state.error && <p role="alert" className="rounded-2xl bg-black/30 px-4 py-2.5 text-sm text-bad">{state.error}</p>}
      <button disabled={pending}
              className="w-full rounded-full bg-white/90 py-3 text-sm font-semibold text-neutral-900 hover:bg-white disabled:opacity-60">
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <p className="text-center text-xs text-white/55">
        Demo account: {DEMO_EMAIL} / {DEMO_PASSWORD}
      </p>
    </form>
  );
}
