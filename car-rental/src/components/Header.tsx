"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SHOWCASE } from "@/lib/showcase";
import Logo from "./Logo";
import { MenuIcon, PhoneIcon, XIcon } from "./Icons";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/cars", label: "Our fleet" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#faq", label: "FAQ" },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const dark = pathname === "/";

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md ${
        dark ? "border-white/10 bg-ink-950/95" : "border-zinc-200 bg-white/85"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo light={dark} />

        <nav className="hidden items-center gap-8 md:flex">
          {NAV.map((item) => {
            const active = item.href === pathname || (item.href === "/cars" && pathname.startsWith("/cars"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors ${
                  dark
                    ? active ? "text-white" : "text-zinc-400 hover:text-white"
                    : active ? "text-ink-950" : "text-zinc-500 hover:text-ink-950"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          {!SHOWCASE && <a
            href="tel:+15550142020"
            className={`flex items-center gap-2 text-sm font-medium ${dark ? "text-zinc-300" : "text-zinc-600"}`}
          >
            <PhoneIcon width={16} height={16} /> +1 555 014 2020
          </a>}
          <Link
            href="/cars"
            className="rounded-full bg-accent-400 px-5 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-accent-300"
          >
            Book a car
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`rounded-lg p-2 md:hidden ${dark ? "text-white" : "text-ink-950"}`}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <XIcon /> : <MenuIcon />}
        </button>
      </div>

      {open && (
        <nav className={`border-t px-4 pb-4 md:hidden ${dark ? "border-white/10" : "border-zinc-200"}`}>
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`block py-3 text-base font-medium ${dark ? "text-zinc-200" : "text-zinc-700"}`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/cars"
            onClick={() => setOpen(false)}
            className="mt-2 block rounded-full bg-accent-400 px-5 py-3 text-center font-semibold text-ink-950"
          >
            Book a car
          </Link>
        </nav>
      )}
    </header>
  );
}
