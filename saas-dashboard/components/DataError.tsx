/**
 * Shown when Supabase answers with an error. Rendered on the server, so the real reason
 * reaches the screen (Next.js hides thrown error messages in production).
 */
export function DataError({ error }: { error: unknown }) {
  const message = error instanceof Error ? error.message : String(error);
  const missingSql = /schema cache|does not exist|Could not find/i.test(message);
  const notConfigured = /not configured/i.test(message);
  const badKey = /Invalid API key|JWT|apikey/i.test(message);

  return (
    <div className="card grid min-h-[420px] place-items-center p-8 text-center">
      <div className="max-w-lg">
        <h2 className="text-xl font-semibold">Couldn&apos;t load the data</h2>
        <p className="mt-2 text-sm text-white/70">
          {missingSql
            ? "The database is missing a table or function this screen needs. Run every file in supabase/migrations in the Supabase SQL Editor (or the whole supabase/setup.sql on a new project)."
            : notConfigured
              ? "Supabase is not configured. Copy .env.example to .env.local, fill in the Project URL and publishable key, and restart the dev server."
              : badKey
                ? "Supabase rejected the API key. Check NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local and restart the dev server."
                : "The database did not answer. Check your internet connection and the Supabase project status."}
        </p>
        <p className="well mt-4 rounded-2xl px-4 py-3 text-left font-mono text-xs break-words text-white/60">{message}</p>
      </div>
    </div>
  );
}
