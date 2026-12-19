import Link from "next/link";
import { CarIcon } from "@/components/Icons";

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-28 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-accent-400 text-ink-950">
        <CarIcon width={32} height={32} />
      </span>
      <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-ink-950">Wrong turn</h1>
      <p className="mt-3 text-zinc-500">
        We couldn&apos;t find this page. The car may have been removed from our fleet, or the link is incorrect.
      </p>
      <Link href="/cars" className="mt-8 rounded-full bg-ink-950 px-6 py-3 font-semibold text-white hover:bg-ink-800">
        Browse all cars
      </Link>
    </section>
  );
}
