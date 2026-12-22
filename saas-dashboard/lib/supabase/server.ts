import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "../database.types";

/**
 * Supabase client that acts as the signed-in user (session from cookies).
 * Use it for anything that writes: row level security only lets signed-in users change data.
 */
export async function getUserSupabase() {
  const store = await cookies();
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => store.getAll(),
        setAll(list) {
          // Server Components can't set cookies; the proxy refreshes the session instead
          try {
            list.forEach(({ name, value, options }) => store.set(name, value, options));
          } catch {}
        },
      },
    },
  );
}

/** The signed-in user, checked with Supabase Auth, or null. */
export async function getUser() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return null;
  const db = await getUserSupabase();
  const { data } = await db.auth.getUser();
  return data.user;
}
