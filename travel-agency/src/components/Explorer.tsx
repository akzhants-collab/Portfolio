"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { destinations, formatPrice, type Destination } from "@/data/destinations";
import { ArrowRight, ChevronLeft, ChevronRight, HeartIcon, PauseIcon, PlayIcon, StarIcon } from "./Icons";

const AUTOPLAY_MS = 7000;
const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
const pad = (n: number) => String(n).padStart(2, "0");
const total = destinations.length;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The destination slider shared by the home page and the tour pages.
 * It lives in a layout, so it stays mounted while the URL changes between
 * "/" and "/tours/[slug]": the cards slide up into a strip and the tour
 * details (the page itself) rise in underneath.
 */
export default function Explorer({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const routeSlug = pathname.match(/^\/tours\/([^/]+)/)?.[1];
  const routeIndex = routeSlug ? destinations.findIndex((d) => d.slug === routeSlug) : -1;
  const mode = routeIndex < 0 ? "hero" : /\/book\/?$/.test(pathname) ? "book" : "details";

  const [heroIndex, setHeroIndex] = useState(routeIndex >= 0 ? routeIndex : 0);
  // Coming back from a tour page, the slider continues from that tour.
  if (routeIndex >= 0 && routeIndex !== heroIndex) setHeroIndex(routeIndex);
  const active = mode === "hero" ? heroIndex : routeIndex;

  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [liked, setLiked] = useState<Set<string>>(() => new Set());

  // Card positions before a change, used to animate cards to their new place (FLIP).
  const cardEls = useRef(new Map<string, HTMLElement>());
  const prevRects = useRef(new Map<string, DOMRect>());
  const prevMode = useRef(mode);
  const touchX = useRef<number | null>(null);
  const rowRef = useRef<HTMLDivElement>(null);

  const snapshot = useCallback(() => {
    prevRects.current.clear();
    cardEls.current.forEach((el, slug) => prevRects.current.set(slug, el.getBoundingClientRect()));
  }, []);

  const go = useCallback(
    (index: number) => {
      snapshot();
      setHeroIndex(((index % total) + total) % total);
    },
    [snapshot],
  );

  const openTour = useCallback(
    (slug: string) => {
      snapshot();
      router.push(`/tours/${slug}`);
    },
    [router, snapshot],
  );

  const backHome = () => {
    snapshot();
    router.push("/");
  };

  useLayoutEffect(() => {
    const modeChanged = prevMode.current !== mode;
    prevMode.current = mode;
    if (reducedMotion()) return prevRects.current.clear();

    // While the cards fly between the big row and the strip, the strip must not clip them.
    const row = rowRef.current;
    if (modeChanged && row && prevRects.current.size) {
      row.style.overflow = "visible";
      window.setTimeout(() => row.style.removeProperty("overflow"), 900);
    }

    cardEls.current.forEach((el, slug) => {
      const prev = prevRects.current.get(slug);
      if (!prev) return;
      const now = el.getBoundingClientRect();
      const dx = prev.left - now.left;
      const dy = prev.top - now.top;

      if (modeChanged) {
        const sx = prev.width / now.width;
        const sy = prev.height / now.height;
        el.animate(
          [
            { transformOrigin: "top left", transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
            { transformOrigin: "top left", transform: "none" },
          ],
          { duration: 850, easing: EASE },
        );
      } else if (dx > 0) {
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
  }, [active, mode]);

  // Autoplay on the home page, paused by the user or while the pointer is over the cards.
  const running = mode === "hero" && !paused && !hovering;
  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => go(heroIndex + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [heroIndex, running, go]);

  useEffect(() => {
    if (mode !== "hero") return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, select")) return;
      if (e.key === "ArrowRight") go(heroIndex + 1);
      if (e.key === "ArrowLeft") go(heroIndex - 1);
      if (e.key === "Enter" && e.target === document.body) openTour(destinations[heroIndex].slug);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, heroIndex, go, openTour]);

  // An unknown /tours/... address: show the page (404) without the slider.
  if (routeSlug && routeIndex < 0) return <>{children}</>;

  const current = destinations[active];
  const queue = Array.from({ length: total }, (_, k) => destinations[(active + k) % total]);
  const hero = mode === "hero";
  const book = mode === "book";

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
      className={`relative bg-ink-950 ${hero ? "h-svh min-h-[620px] overflow-clip" : "min-h-svh overflow-x-clip"}`}
      onTouchStart={(e) => {
        if (hero) touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(heroIndex + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      {/* Background photos, cross-faded. Fixed on tour pages so the page can scroll over them. */}
      <div
        className={`${hero ? "absolute" : "fixed"} inset-0 overflow-hidden transition-[filter,transform] duration-700 ${
          book ? "scale-105 blur-md" : ""
        }`}
      >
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
                preload={i === active}
                loading="eager"
                className="object-cover"
              />
            </div>
          </div>
        ))}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.75)_0%,rgba(0,0,0,.35)_45%,rgba(0,0,0,.08)_72%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,.65)_0%,rgba(0,0,0,0)_45%)]" />
        <div className="absolute inset-x-0 top-0 h-40 bg-[linear-gradient(180deg,rgba(0,0,0,.6),rgba(0,0,0,0))]" />
        <div
          className={`absolute inset-0 transition-[opacity,background-color] duration-700 ${
            hero ? "opacity-0" : "opacity-100"
          } ${book ? "bg-ink-950/75" : "bg-ink-950/60"}`}
        />
      </div>

      {/* Autoplay timer */}
      {hero && (
        <div className="absolute inset-x-0 top-0 z-30 h-[3px] bg-white/10">
          <div
            key={heroIndex}
            className="timer h-full bg-accent-400"
            style={{ animationDuration: `${AUTOPLAY_MS}ms`, animationPlayState: running ? "running" : "paused" }}
          />
        </div>
      )}

      {/* Title block */}
      {hero && (
        <div
          key={current.slug}
          aria-live={running ? "off" : "polite"}
          className="absolute inset-x-5 top-[15%] z-10 sm:inset-x-8 lg:left-16 lg:right-auto lg:top-[23%] lg:w-[min(560px,42vw)]"
        >
          <TitleBlock d={current} liked={liked.has(current.slug)} onLike={toggleLike} onOpen={() => openTour(current.slug)} />
        </div>
      )}

      {/* Destination cards: a big row on the home page, a strip at the top on tour pages */}
      <div
        ref={rowRef}
        className={
          hero
            ? "absolute bottom-[96px] left-5 z-20 flex gap-3 sm:left-8 lg:bottom-[19%] lg:left-1/2 lg:gap-[22px]"
            : `absolute inset-x-0 top-[80px] z-20 flex items-center gap-3 px-5 py-2 [scrollbar-width:none] sm:px-8 lg:top-[92px] lg:gap-3.5 lg:px-16 ${
                book ? "pointer-events-none overflow-visible" : "overflow-x-auto"
              }`
        }
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        inert={book}
        aria-hidden={book || undefined}
      >
        {!hero && (
          <button
            type="button"
            onClick={backHome}
            aria-label="Back to all destinations"
            className={`rise grid h-11 w-11 flex-none place-items-center rounded-full border-[1.5px] border-white/60 transition-[color,background-color,border-color,translate,opacity] duration-700 hover:border-accent-400 hover:bg-accent-400 hover:text-ink-950 ${
              book ? "-translate-y-56 opacity-0" : ""
            }`}
          >
            <ChevronLeft />
          </button>
        )}
        {queue.map((d, k) => {
          const isActive = k === 0;
          return (
            <button
              key={d.slug}
              type="button"
              ref={(el) => {
                if (el) cardEls.current.set(d.slug, el);
                return () => {
                  cardEls.current.delete(d.slug);
                };
              }}
              onClick={() => {
                if (!hero) {
                  if (!isActive) openTour(d.slug);
                } else if (isActive) openTour(d.slug);
                else go(destinations.indexOf(d));
              }}
              aria-current={isActive ? "true" : undefined}
              style={book ? { transitionDelay: `${k * 45}ms` } : undefined}
              aria-label={
                isActive && hero ? `Open the ${d.title} tour` : hero ? `Show ${d.title}, ${d.country}` : `${d.title} tour`
              }
              className={`group relative flex-none overflow-hidden text-left shadow-[0_20px_40px_rgba(0,0,0,.45)] outline-none focus-visible:ring-2 focus-visible:ring-white ${
                hero
                  ? "h-[160px] w-[118px] rounded-xl sm:h-[230px] sm:w-[160px] lg:h-[min(310px,34vh)] lg:w-[min(210px,23vh)] lg:rounded-2xl"
                  : `h-[72px] rounded-xl lg:h-[88px] ${isActive ? "w-[150px] lg:w-[180px]" : "w-[120px] lg:w-[150px]"}`
              } ${isActive ? "outline-[3px] outline-offset-4 outline-accent-400 outline-solid" : ""} ${
                hero ? "" : "transition-[translate,opacity] duration-700 ease-[cubic-bezier(.5,0,.75,0)]"
              } ${book ? "-translate-y-56 opacity-0" : ""}`}
            >
              <Image
                src={d.image.replace("w=2400", "w=600")}
                alt=""
                fill
                sizes="220px"
                className={`object-cover transition duration-700 group-hover:scale-110 ${
                  !hero && !isActive ? "opacity-70 group-hover:opacity-100" : ""
                }`}
              />
              <span className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,.8),rgba(0,0,0,0)_65%)]" />
              {hero ? (
                <span className="absolute inset-x-3 bottom-3 lg:inset-x-[18px] lg:bottom-5">
                  {isActive ? (
                    <span className="mb-2 inline-block rounded-full bg-accent-400 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ink-950">
                      Now
                    </span>
                  ) : (
                    <span className="mb-2 block h-0.5 w-3.5 bg-white" />
                  )}
                  <span className="block truncate text-[11px] text-white/85">
                    {d.place} · {d.country}
                  </span>
                  <span className="mt-1 block font-display text-[20px] leading-[0.95] sm:text-[22px] lg:text-[30px]">
                    {d.title}
                  </span>
                  <span className="mt-1.5 block text-xs font-semibold text-accent-400">
                    {isActive ? (
                      <span className="inline-flex items-center gap-1">
                        Open tour <ArrowRight width={13} height={13} />
                      </span>
                    ) : (
                      `from ${formatPrice(d.price)}`
                    )}
                  </span>
                </span>
              ) : (
                <span className="absolute inset-x-2.5 bottom-2">
                  <span className="block font-display text-[18px] leading-none lg:text-[20px]">{d.place}</span>
                  <span className="block text-[10px] text-white/75">{d.country}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Controls */}
      {hero && (
        <div className="absolute inset-x-5 bottom-7 z-20 flex items-center gap-3 sm:inset-x-8 lg:bottom-[6%] lg:left-1/2 lg:right-16 lg:gap-5">
          <RoundButton label="Previous destination" onClick={() => go(heroIndex - 1)}>
            <ChevronLeft />
          </RoundButton>
          <RoundButton label="Next destination" onClick={() => go(heroIndex + 1)}>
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
              style={{ width: `${((heroIndex + 1) / total) * 100}%` }}
            />
          </div>
          <p className="font-display text-[40px] leading-none lg:text-[64px]" aria-label={`Slide ${heroIndex + 1} of ${total}`}>
            {pad(heroIndex + 1)}
            <span className="text-lg text-white/50 lg:text-2xl"> / {pad(total)}</span>
          </p>
        </div>
      )}

      {/* Tour details (the page) */}
      {!hero && <div className="relative z-10">{children}</div>}
    </section>
  );
}

function TitleBlock({
  d,
  liked,
  onLike,
  onOpen,
}: {
  d: Destination;
  liked: boolean;
  onLike: () => void;
  onOpen: () => void;
}) {
  const words = d.title.toUpperCase().split(" ");
  const discount = d.oldPrice ? Math.round((1 - d.price / d.oldPrice) * 100) : 0;
  const delay = (i: number) => ({ animationDelay: `${i * 90}ms` });

  return (
    <>
      <p className="rise flex items-center gap-3 text-lg sm:text-xl" style={delay(0)}>
        <span className="h-[3px] w-8 bg-white" />
        {d.country} · {d.place}
      </p>
      <h1
        className="rise my-3 font-display text-[clamp(52px,9vh,80px)] leading-[0.88] lg:my-5 lg:text-[clamp(72px,15vh,138px)]"
        style={delay(1)}
      >
        {words[0]}
        <br />
        {words.slice(1).join(" ")}
      </h1>
      <p
        className="rise max-w-[430px] text-sm leading-relaxed text-white/85 [@media(max-height:720px)]:hidden lg:text-[15px] lg:leading-[1.65]"
        style={delay(2)}
      >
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
          onClick={onOpen}
          className="group flex items-center gap-2 rounded-full bg-accent-400 px-7 py-4 text-sm font-bold text-ink-950 transition-colors hover:bg-accent-300"
        >
          View tour
          <ArrowRight width={18} height={18} className="transition-transform group-hover:translate-x-1" />
        </button>
        <Link
          href="/tours"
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
      <div
        className="rise mt-10 hidden gap-7 text-[13px] text-white/85 lg:flex [@media(max-height:860px)]:!hidden"
        style={delay(5)}
      >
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
