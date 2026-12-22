"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./icons";
import { NAV, isActive } from "./nav";

// The current path is only known at request time on dynamic pages (such as a customer profile),
// so the bars are prerendered with nothing highlighted and the highlight streams in.

/** Floating capsule with icons: left of the window on desktop, bottom bar on phones. */
export function Rail() {
  return <Suspense fallback={<RailView pathname="" />}><LiveRail /></Suspense>;
}
function LiveRail() {
  return <RailView pathname={usePathname()} />;
}
function RailView({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Main"
         className="glass fixed inset-x-4 bottom-4 z-30 flex justify-around rounded-[32px] p-2
                    lg:static lg:flex-col lg:justify-start lg:gap-2 lg:rounded-[40px] lg:p-2.5">
      {NAV.map((item) => {
        const on = isActive(pathname, item.href);
        return (
          <Link key={item.href} href={item.href} title={item.label} aria-label={item.label}
                aria-current={on ? "page" : undefined}
                className={`grid size-12 place-items-center rounded-full transition-colors duration-200
                  ${on ? "bg-white/90 text-neutral-900" : "text-white/85 hover:bg-white/15"}`}>
            <Icon name={item.icon} width={21} height={21} />
          </Link>
        );
      })}
    </nav>
  );
}

/** Pill-shaped tab bar under the window (visionOS "ornament"). Desktop only. */
export function TabBar() {
  return <Suspense fallback={<TabBarView pathname="" />}><LiveTabBar /></Suspense>;
}
function LiveTabBar() {
  return <TabBarView pathname={usePathname()} />;
}
function TabBarView({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Sections" className="glass mx-auto mt-5 hidden w-fit items-center gap-1 rounded-full p-1.5 lg:flex">
      {NAV.filter((item) => item.href !== "/settings").map((item) => {
        const on = isActive(pathname, item.href);
        return (
          <Link key={item.href} href={item.href} aria-current={on ? "page" : undefined}
                className={`rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-200
                  ${on ? "bg-white/90 font-semibold text-neutral-900" : "text-white/85 hover:bg-white/15"}`}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
