import Link from "next/link";
import { connection } from "next/server";
import { getUser } from "@/lib/supabase/server";
import { signOut } from "@/app/actions/auth";

/** "Sign in" for visitors, "Sign out" for the signed-in user. */
export async function Account() {
  await connection();
  const user = await getUser().catch(() => null);
  if (!user) {
    return (
      <Link href="/login" className="rounded-full bg-white/90 px-3.5 py-2.5 text-sm sm:px-4 font-semibold whitespace-nowrap text-neutral-900 hover:bg-white">
        Sign in
      </Link>
    );
  }
  return (
    <form action={signOut}>
      <button title={`Signed in as ${user.email}`}
              className="rounded-full bg-white/12 px-4 py-2.5 text-sm font-medium whitespace-nowrap hover:bg-white/20">
        Sign out
      </button>
    </form>
  );
}
