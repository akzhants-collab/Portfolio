"use server";

import { redirect } from "next/navigation";
import { getUserSupabase } from "@/lib/supabase/server";

export type AuthState = { error?: string };

/** Only allow redirects to pages of this site */
const safeNext = (v: FormDataEntryValue | null) => {
  const s = typeof v === "string" ? v : "/";
  return s.startsWith("/") && !s.startsWith("//") ? s : "/";
};

export async function signIn(_: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };

  const db = await getUserSupabase();
  const { error } = await db.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message === "Invalid login credentials" ? "Wrong email or password." : error.message };
  redirect(safeNext(form.get("next")));
}

export async function signOut() {
  const db = await getUserSupabase();
  await db.auth.signOut();
  redirect("/");
}
