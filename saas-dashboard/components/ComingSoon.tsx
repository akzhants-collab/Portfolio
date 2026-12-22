import Link from "next/link";
import { PageHeader } from "./PageHeader";

export function ComingSoon({ title, stage, children }: { title: string; stage: number; children: React.ReactNode }) {
  return (
    <>
      <PageHeader title={title} />
      <div className="card grid min-h-[420px] place-items-center p-8 text-center">
        <div className="max-w-md">
          <span className="chip text-white/70">Stage {stage}</span>
          <h2 className="mt-3 text-xl font-semibold">{title} is on the way</h2>
          <p className="mt-2 text-sm text-white/65">{children}</p>
          <Link href="/" className="mt-5 inline-block rounded-full bg-white/90 px-5 py-2.5 text-sm font-semibold text-neutral-900">
            Back to Overview
          </Link>
        </div>
      </div>
    </>
  );
}
