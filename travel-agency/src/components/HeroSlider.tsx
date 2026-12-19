"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { destinations, formatPrice, type Destination } from "@/data/destinations";
import { ArrowRight, ChevronLeft, ChevronRight, HeartIcon, PauseIcon, PlayIcon, StarIcon } from "./Icons";

const AUTOPLAY_MS = 7000;
const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
const pad = (n: number) => String(n).padStart(2, "0");

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function HeroSlider() {
  const total = destinations.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [liked, setLiked] = useState<Set<string>>(() => new Set());

  // Card positions before a switch, used to slide cards to their new place (FLIP).
  const cardEls = useRef(new Map<string, HTMLElement>());
  const prevRects = useRef(new Map<string, DOMRect>());
  const touchX = useRef<number | null>(null);

  const go = useCallback(
    (index: number) => {
      prevRects.current.clear();
      cardEls.current.forEach((el, slug) => prevRects.current.set(slug, el.getBoundingClientRect()));
      setActive(((index % total) + total) % total);
    },
    [total],
  );

  useLayoutEffect(() => {
    if (reducedMotion()) return;
    cardEls.current.forEach((el, slug) => {
      const prev = prevRects.current.get(slug);
      if (!prev) return;
      const dx = prev.left - el.getBoundingClientRect().left;
      if (dx > 0) {
        el.animate([{ transform: `translateX(${dx}px)` }, { transform: "none" }], { duration: 750, easing: EASE });
      } else if (dx < 0) {
        // The card wrapped around from the front of the row to the back.
        el.animate(
          [
            { opacity: 0, transform: "translateX(120px) scale(0.92)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 750, delay: 120, easing: EASE, fill: "backwards" },
        );
      }
    });
    prevRects.current.clear();
  }, [active]);

  // Autoplay, paused by the user or while the pointer is over the cards.
  const running = !paused && !hovering;
  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => go(active + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [active, running, go]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select")) return;
      if (e.key === "ArrowRight") go(active + 1);
      if (e.key === "ArrowLeft") go(active - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, go]);

  const current = destinations[active];
  const queue = Array.from({ length: total - 1 }, (_, k) => destinations[(active + 1 + k) % total]);
  const isLiked = liked.has(current.slug);

  const toggleLike = () =>
    setLiked((s) => {
      const next = new Set(s);
      if (next.has(current.slug)) next.delete(current.slug);
      else next.add(current.slug);
      return next;
    });

  return (
    <section
      id="destinations"
      aria-roledescription="carousel"
      aria-label="Destinations"
      className="relative h-svh min-h-[620px] overflow-hidden bg-ink-950"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(active + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      {/* Background photos, cross-faded */}
      {destinations.map((d, i) => (
        <div
          key={d.slug}
          aria-hidden={i !== active}
          className={`absolute inset-0 transition-opacity duration-[1200ms] ease-out ${
            i === active ? "opacity-100" : "opacity-0"
          }`}
        >
          <div key={i === active ? `on-${active}` : "off"} className={`absolute inset-0 ${i === active ? "kenburns" : ""}`}>
            <Image
              src={d.image}
              alt={`${d.place}, ${d.country}`}
              fill
              sizes="100vw"
              preload={i === 0}
              loading="eager"
              className="object-cover"
            />
          </div>
        </div>
      ))}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.75)_0%,rgba(0,0,0,.35)_45%,rgba(0,0,0,.08)_72%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,.65)_0%,rgba(0,0,0,0)_45%)]" />
      <div className="absolute inset-x-0 top-0 h-40 bg-[linear-gradient(180deg,rgba(0,0,0,.6),rgba(0,0,0,0))]" />

      {/* Autoplay timer */}
      <div className="absolute inset-x-0 top-0 z-30 h-[3px] bg-white/10">
        <div
          key={active}
          className="timer h-full bg-accent-400"
          style={{ animationDuration: `${AUTOPLAY_MS}ms`, animationPlayState: running ? "running" : "paused" }}
        />
      </div>

      {/* Title block */}
      <div
        key={current.slug}
        aria-live={running ? "off" : "polite"}
        className="absolute inset-x-5 top-[15%] z-10 sm:inset-x-8 lg:left-16 lg:right-auto lg:top-[23%] lg:w-[560px]"
      >
        <TitleBlock d={current} liked={isLiked} onLike={toggleLike} />
      </div>

      {/* Destination cards */}
      <div
        className="absolute bottom-[96px] left-5 z-20 flex gap-3 sm:left-8 lg:bottom-[19%] lg:left-1/2 lg:gap-[22px]"
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
      >
        {queue.map((d) => (
          <button
            key={d.slug}
            type="button"
            ref={(el) => {
              if (el) cardEls.current.set(d.slug, el);
              return () => {
                cardEls.current.delete(d.slug);
              };
            }}
            onClick={() => go(destinations.indexOf(d))}
            aria-label={`Show ${d.title}, ${d.country}`}
            className="group relative h-[160px] w-[118px] flex-none overflow-hidden rounded-xl text-left shadow-[0_20px_40px_rgba(0,0,0,.45)] outline-none ring-accent-400 ring-offset-4 ring-offset-transparent focus-visible:ring-2 sm:h-[230px] sm:w-[160px] lg:h-[min(310px,34vh)] lg:w-[min(210px,23vh)] lg:rounded-2xl"
          >
            <Image
              src={d.image.replace("w=2400", "w=600")}
              alt=""
              fill
              sizes="220px"
              className="object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <span className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,.8),rgba(0,0,0,0)_60%)]" />
            <span className="absolute inset-x-3 bottom-3 lg:inset-x-[18px] lg:bottom-5">
              <span className="mb-2 block h-0.5 w-3.5 bg-white" />
              <span className="block truncate text-[11px] text-white/85">
                {d.place} · {d.country}
              </span>
              <span className="mt-1 block font-display text-[20px] leading-[0.95] sm:text-[22px] lg:text-[30px]">{d.title}</span>
              <span className="mt-1.5 block text-xs font-semibold text-accent-400">from {formatPrice(d.price)}</span>
            </span>
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="absolute inset-x-5 bottom-7 z-20 flex items-center gap-3 sm:inset-x-8 lg:bottom-[6%] lg:left-1/2 lg:right-16 lg:gap-5">
        <RoundButton label="Previous destination" onClick={() => go(active - 1)}>
          <ChevronLeft />
        </RoundButton>
        <RoundButton label="Next destination" onClick={() => go(active + 1)}>
          <ChevronRight />
        </RoundButton>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Resume autoplay" : "Pause autoplay"}
          className="hidden h-9 w-9 place-items-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white sm:grid"
        >
          {paused ? <PlayIcon width={16} height={16} /> : <PauseIcon width={16} height={16} />}
        </button>
        <div className="relative ml-1 h-0.5 flex-1 bg-white/25 lg:ml-3">
          <div
            className="absolute -top-px left-0 h-1 bg-accent-400 transition-[width] duration-700"
            style={{ width: `${((active + 1) / total) * 100}%` }}
          />
        </div>
        <p className="font-display text-[40px] leading-none lg:text-[64px]" aria-label={`Slide ${active + 1} of ${total}`}>
          {pad(active + 1)}
          <span className="text-lg text-white/50 lg:text-2xl"> / {pad(total)}</span>
        </p>
      </div>

      {/* Stats */}
      <div className="absolute bottom-[6%] left-16 z-10 hidden gap-7 text-[13px] text-white/85 lg:flex">
        {[
          ["4.9 ★", "12k travelers"],
          [String(total), "countries"],
          ["24/7", "support"],
        ].map(([v, l]) => (
          <p key={l}>
            <span className="block text-[22px] font-semibold text-white">{v}</span>
            {l}
          </p>
        ))}
      </div>
    </section>
  );
}

function TitleBlock({ d, liked, onLike }: { d: Destination; liked: boolean; onLike: () => void }) {
  const words = d.title.toUpperCase().split(" ");
  const discount = d.oldPrice ? Math.round((1 - d.price / d.oldPrice) * 100) : 0;
  const delay = (i: number) => ({ animationDelay: `${i * 90}ms` });

  return (
    <>
      <p className="rise flex items-center gap-3 text-lg sm:text-xl" style={delay(0)}>
        <span className="h-[3px] w-8 bg-white" />
        {d.country} · {d.place}
      </p>
      <h1 className="rise my-3 font-display text-[clamp(52px,9vh,80px)] leading-[0.88] lg:my-5 lg:text-[clamp(72px,15.5vh,138px)]" style={delay(1)}>
        {words[0]}
        <br />
        {words.slice(1).join(" ")}
      </h1>
      <p className="rise max-w-[430px] text-sm leading-relaxed text-white/85 [@media(max-height:720px)]:hidden lg:text-[15px] lg:leading-[1.65]" style={delay(2)}>
        {d.description}
      </p>
      <div className="rise my-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 lg:my-7" style={delay(3)}>
        <span className="text-sm text-white/70">from</span>
        <span className="text-[32px] font-bold leading-none lg:text-[40px]">{formatPrice(d.price)}</span>
        {d.oldPrice && (
          <>
            <s className="text-white/55">{formatPrice(d.oldPrice)}</s>
            <span className="rounded-md bg-red-500 px-2 py-1 text-xs font-bold">−{discount}%</span>
          </>
        )}
        <span className="text-sm text-white/70">/ {d.nights} nights</span>
        <span className="hidden items-center gap-1 text-sm text-white/70 sm:flex">
          <StarIcon width={14} height={14} className="text-accent-400" />
          {d.rating.toFixed(1)} ({d.reviews})
        </span>
      </div>
      <div className="rise flex items-center gap-3 lg:gap-3.5" style={delay(4)}>
        <button
          type="button"
          className="group flex items-center gap-2 rounded-full bg-accent-400 px-7 py-4 text-sm font-bold text-ink-950 transition-colors hover:bg-accent-300"
        >
          View tour
          <ArrowRight width={18} height={18} className="transition-transform group-hover:translate-x-1" />
        </button>
        <Link
          href="/#tours"
          className="hidden rounded-full border-[1.5px] border-white/70 px-7 py-[15px] text-[13px] font-semibold uppercase tracking-[0.08em] transition-colors hover:bg-white hover:text-ink-950 sm:block"
        >
          All tours
        </Link>
        <button
          type="button"
          onClick={onLike}
          aria-pressed={liked}
          aria-label={liked ? "Remove from favorites" : "Add to favorites"}
          className={`grid h-[52px] w-[52px] place-items-center rounded-full backdrop-blur transition-colors ${
            liked ? "bg-white text-red-500" : "bg-white/15 hover:bg-white/25"
          }`}
        >
          <HeartIcon filled={liked} />
        </button>
      </div>
    </>
  );
}

function RoundButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid h-[42px] w-[42px] flex-none place-items-center rounded-full border-[1.5px] border-white/60 transition-colors hover:border-accent-400 hover:bg-accent-400 hover:text-ink-950 lg:h-[58px] lg:w-[58px]"
    >
      {children}
    </button>
  );
}
