import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { Icon } from "../icons";
import { customerSearch, parseCustomerQuery } from "@/lib/customers";

type Search = Promise<Record<string, string | string[] | undefined>>;

/**
 * A second glass window. On wide screens it stands to the right of the page and the page
 * makes room for it; on smaller screens it slides over the page with a dimmed backdrop.
 */
export function SidePanel({ searchParams, label, children }: { searchParams: Search; label: string; children: ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <Backdrop searchParams={searchParams} />
      </Suspense>
      <aside aria-label={label}
             className="side-panel glass fixed inset-x-2 top-2 bottom-2 z-40 flex flex-col overflow-hidden rounded-[32px]
                        sm:inset-x-auto sm:right-4 sm:w-[420px] xl:top-8 xl:right-6 xl:bottom-8 xl:z-30 xl:rounded-[40px]
                        animate-[panel-in_.28s_cubic-bezier(.2,.8,.2,1)]">
        <div className="absolute top-4 right-4 z-10">
          <Suspense fallback={null}>
            <CloseButton searchParams={searchParams} />
          </Suspense>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6">{children}</div>
      </aside>
    </>
  );
}

async function closeHref(searchParams: Search) {
  return `/customers${customerSearch(parseCustomerQuery(await searchParams))}`;
}

async function CloseButton({ searchParams }: { searchParams: Search }) {
  return (
    <Link href={await closeHref(searchParams)} scroll={false} aria-label="Close"
          className="grid size-9 place-items-center rounded-full bg-white/12 hover:bg-white/22">
      <Icon name="close" width={16} height={16} strokeWidth={2.2} />
    </Link>
  );
}

async function Backdrop({ searchParams }: { searchParams: Search }) {
  return (
    <Link href={await closeHref(searchParams)} scroll={false} aria-hidden="true" tabIndex={-1}
          className="fixed inset-0 z-40 bg-black/30 animate-[fade-in_.2s_ease-out] xl:hidden" />
  );
}

export function PanelSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading">
      <div className="flex items-center gap-3">
        <div className="skeleton size-14 rounded-full" />
        <div className="flex-1 space-y-2"><div className="skeleton h-5 w-40" /><div className="skeleton h-4 w-56" /></div>
      </div>
      <div className="grid grid-cols-3 gap-2">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-16" />)}</div>
      <div className="skeleton h-36" />
      <div className="skeleton h-48" />
    </div>
  );
}
