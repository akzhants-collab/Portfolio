"use client";

import { useSyncExternalStore } from "react";
import { Icon } from "./icons";

type Theme = "light" | "dark";

function subscribe(cb: () => void) {
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => obs.disconnect();
}
function applyTheme(t: Theme) {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem("theme", t); } catch {}
}

const read = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

/** Light / Dark switch. The choice is kept in localStorage and applied before paint (see layout). */
/** `compact` shows only the icons below the xl breakpoint (used in the page header) */
export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const theme = useSyncExternalStore(subscribe, read, () => "light" as Theme);
  return (
    <div role="radiogroup" aria-label="Theme" className="flex rounded-full bg-black/15 p-[3px]">
      {(["light", "dark"] as const).map((t) => (
        <button key={t} role="radio" aria-checked={theme === t} onClick={() => applyTheme(t)}
                className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 sm:px-3  text-xs font-medium capitalize transition-colors
                  ${theme === t ? "bg-white/25 text-white" : "text-white/60 hover:text-white"}`}>
          <Icon name={t === "light" ? "sun" : "moon"} width={14} height={14} />
          <span className={compact ? "max-xl:sr-only" : ""}>{t}</span>
        </button>
      ))}
    </div>
  );
}
