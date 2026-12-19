"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import { CloseIcon, MenuIcon, SearchIcon } from "./Icons";

const links = [
  { label: "Home", href: "/" },
  { label: "Destinations", href: "/destinations" },
  { label: "Tours", href: "/tours" },
  { label: "Hot deals", href: "/deals" },
  { label: "About", href: "/about" },
  { label: "Contacts", href: "/contacts" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const current =
    pathname === "/" ? "Home" : links.find((l) => l.href !== "/" && pathname.startsWith(l.href))?.label ?? "";

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header className="absolute inset-x-0 top-0 z-40">
      <div className="flex items-center px-5 py-5 sm:px-8 lg:px-16 lg:py-7">
        <Logo />
        <nav className="ml-auto hidden items-center gap-9 xl:flex" aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className={`pb-1.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors hover:text-accent-400 ${
                l.label === current ? "border-b-2 border-accent-400" : "text-white/80"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          aria-label="Search tours"
          className="ml-auto hidden h-10 w-10 place-items-center rounded-full transition-colors hover:bg-white/10 sm:grid xl:ml-7"
        >
          <SearchIcon />
        </button>
        <Link
          href="/request"
          className="ml-3 hidden rounded-full bg-accent-400 px-5 py-3 text-[13px] font-bold text-ink-950 transition-colors hover:bg-accent-300 sm:block"
        >
          Leave a request
        </Link>
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setOpen(true)}
          className="ml-auto grid h-11 w-11 place-items-center rounded-full bg-white/15 backdrop-blur sm:ml-3 xl:hidden"
        >
          <MenuIcon />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-ink-950/95 px-6 py-5 backdrop-blur-xl xl:hidden">
          <div className="flex items-center">
            <Logo />
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="ml-auto grid h-11 w-11 place-items-center rounded-full bg-white/10"
            >
              <CloseIcon />
            </button>
          </div>
          <nav className="mt-12 flex flex-col gap-2" aria-label="Mobile">
            {links.map((l, i) => (
              <Link
                key={l.label}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rise font-display text-5xl tracking-wide hover:text-accent-400"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <Link
            href="/request"
            onClick={() => setOpen(false)}
            className="mt-auto rounded-full bg-accent-400 py-4 text-center font-bold text-ink-950"
          >
            Leave a request
          </Link>
        </div>
      )}
    </header>
  );
}
