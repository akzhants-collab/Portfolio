import Link from "next/link";

export default function NotFound() {
  return (
    <section className="grid min-h-svh place-items-center px-6 text-center">
      <div>
        <p className="font-display text-[140px] leading-none text-accent-400">404</p>
        <h1 className="mt-2 font-display text-5xl">This route is off the map</h1>
        <p className="mt-3 text-white/70">The page you are looking for does not exist or has moved.</p>
        <Link href="/" className="mt-8 inline-block rounded-full bg-accent-400 px-7 py-4 font-bold text-ink-950">
          Back to destinations
        </Link>
      </div>
    </section>
  );
}
