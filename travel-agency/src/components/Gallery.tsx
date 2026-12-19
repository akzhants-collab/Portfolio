"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { Photo } from "@/data/tours";
import { ChevronLeft, ChevronRight, CloseIcon, ExpandIcon } from "./Icons";

export default function Gallery({ photos }: { photos: Photo[] }) {
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % photos.length));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + photos.length) % photos.length));
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, photos.length]);

  return (
    <>
      <div className="grid grid-cols-3 gap-3 lg:grid-cols-1 lg:gap-3.5">
        {photos.map((p, i) => (
          <button
            key={p.caption}
            type="button"
            onClick={() => setOpen(i)}
            aria-label={`Open photo: ${p.caption}`}
            className="group relative h-28 overflow-hidden rounded-2xl sm:h-40 lg:h-[150px]"
          >
            <Image src={p.image} alt={p.caption} fill sizes="(min-width: 1024px) 420px, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
            <span className="absolute bottom-2 left-2 hidden rounded-lg bg-black/55 px-2.5 py-1 text-[13px] font-semibold backdrop-blur sm:block lg:bottom-3 lg:left-3.5">
              {p.caption}
            </span>
            <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-black/45 opacity-0 transition-opacity group-hover:opacity-100">
              <ExpandIcon width={15} height={15} />
            </span>
          </button>
        ))}
      </div>

      {open !== null &&
        createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={photos[open].caption}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur"
          onClick={() => setOpen(null)}
        >
          <div className="rise relative aspect-[3/2] w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <Image key={open} src={photos[open].image.replace("w=1200", "w=2000")} alt={photos[open].caption} fill sizes="100vw" className="rounded-2xl object-cover" />
            <p className="absolute -bottom-10 left-0 text-sm text-white/80">
              {photos[open].caption} · {open + 1} / {photos.length}
            </p>
          </div>
          {[
            { label: "Previous photo", icon: <ChevronLeft />, d: -1, cls: "left-4" },
            { label: "Next photo", icon: <ChevronRight />, d: 1, cls: "right-4" },
          ].map((b) => (
            <button
              key={b.label}
              type="button"
              aria-label={b.label}
              onClick={(e) => {
                e.stopPropagation();
                setOpen((open + b.d + photos.length) % photos.length);
              }}
              className={`absolute top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 hover:bg-white/30 ${b.cls}`}
            >
              {b.icon}
            </button>
          ))}
          <button
            type="button"
            aria-label="Close"
            onClick={() => setOpen(null)}
            className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/15 hover:bg-white/30"
          >
            <CloseIcon />
          </button>
        </div>,
          document.body,
        )}
    </>
  );
}
