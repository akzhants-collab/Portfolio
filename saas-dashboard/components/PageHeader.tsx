import { Suspense, type ReactNode } from "react";
import Image from "next/image";
import { Icon } from "./icons";
import { ThemeToggle } from "./ThemeToggle";
import { Notifications } from "./Notifications";
import { Account } from "./Account";

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="mb-5 flex flex-wrap items-center gap-3 lg:flex-nowrap">
      <div className="flex min-w-0 items-center gap-3 lg:shrink-0">
        <Image src="/avatar.jpg" alt="Alex Carter" width={44} height={44}
               className="size-11 shrink-0 rounded-full border-2 border-white/40 object-cover" />
        <div className="min-w-0">
          <div className="text-xs text-white/60">Metrica · Acme Inc.</div>
          <h1 className="truncate text-2xl font-semibold tracking-tight">{title}</h1>
        </div>
      </div>

      <form action="/customers" role="search"
            className="well order-last flex w-full items-center gap-2 rounded-full px-4 py-2.5 text-sm text-white/60
                       focus-within:ring-2 focus-within:ring-white/40 lg:order-none lg:ml-4 lg:w-72 lg:min-w-36 lg:shrink">
        <Icon name="search" width={16} height={16} />
        <input name="q" type="search" placeholder="Search customers, invoices…" aria-label="Search"
               className="w-full bg-transparent text-white placeholder:text-white/60 focus:outline-none" />
      </form>

      <div className="ml-auto flex items-center gap-2 sm:gap-2.5">
        {children}
        {/* On phones the theme switch lives in Settings, to keep the header on one row */}
        <div className="hidden sm:block"><ThemeToggle compact /></div>
        <Suspense fallback={<span className="size-10 rounded-full bg-white/12" />}>
          <Notifications />
        </Suspense>
        <Suspense fallback={null}>
          <Account />
        </Suspense>
      </div>
    </header>
  );
}
