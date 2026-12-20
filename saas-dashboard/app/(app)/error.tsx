"use client";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="card grid min-h-[420px] place-items-center p-8 text-center">
      <div className="max-w-md">
        <h2 className="text-xl font-semibold">Couldn&apos;t load the data</h2>
        <p className="mt-2 text-sm text-white/65">
          The database did not answer. If this is a new Supabase project, check that every file in
          supabase/migrations has been run in the SQL Editor.
        </p>
        {error.digest && <p className="mt-2 font-mono text-xs text-white/40">Ref {error.digest}</p>}
        <button onClick={reset} className="mt-5 rounded-full bg-white/90 px-5 py-2.5 text-sm font-semibold text-neutral-900">
          Try again
        </button>
      </div>
    </div>
  );
}
