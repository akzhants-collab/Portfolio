import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

function Base({ children, ...props }: P) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      width={20}
      height={20}
      {...props}
    >
      {children}
    </svg>
  );
}

export const GlobeIcon = (p: P) => (
  <Base {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18" /></Base>
);
export const ChevronLeft = (p: P) => (
  <Base {...p}><path d="m15 18-6-6 6-6" /></Base>
);
export const ChevronRight = (p: P) => (
  <Base {...p}><path d="m9 18 6-6-6-6" /></Base>
);
export const ArrowRight = (p: P) => (
  <Base {...p}><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></Base>
);
export const HeartIcon = ({ filled, ...p }: P & { filled?: boolean }) => (
  <Base {...p} fill={filled ? "currentColor" : "none"}>
    <path d="M12 20s-7-4.4-9.3-8.6A5 5 0 0 1 12 6a5 5 0 0 1 9.3 5.4C19 15.6 12 20 12 20z" />
  </Base>
);
export const SearchIcon = (p: P) => (
  <Base {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Base>
);
export const MenuIcon = (p: P) => (
  <Base {...p}><path d="M4 7h16M4 12h16M4 17h16" /></Base>
);
export const CloseIcon = (p: P) => (
  <Base {...p}><path d="M6 6l12 12M18 6 6 18" /></Base>
);
export const StarIcon = (p: P) => (
  <Base {...p} fill="currentColor" stroke="none"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" /></Base>
);
export const PauseIcon = (p: P) => (
  <Base {...p}><path d="M9 6v12M15 6v12" /></Base>
);
export const PlayIcon = (p: P) => (
  <Base {...p} fill="currentColor" stroke="none"><path d="M8 5v14l11-7z" /></Base>
);
export const CheckIcon = (p: P) => (
  <Base {...p}><path d="m5 12 5 5 9-10" /></Base>
);
export const PlaneIcon = (p: P) => (
  <Base {...p}><path d="M10.5 13.5 3 11l1.5-1.5 8 .5 4-4a2 2 0 0 1 3 3l-4 4 .5 8L14.5 22 12 14.5" /></Base>
);
export const BedIcon = (p: P) => (
  <Base {...p}><path d="M3 18V7" /><path d="M3 14h18v4" /><path d="M21 14v-2a3 3 0 0 0-3-3h-7v5" /><circle cx="7" cy="11" r="1.5" /></Base>
);
export const MealIcon = (p: P) => (
  <Base {...p}><path d="M5 3v8a2 2 0 0 0 2 2v8" /><path d="M9 3v8a2 2 0 0 1-2 2" /><path d="M7 3v6" /><path d="M17 21V3c-2 1-3 4-3 7s1 4 3 4" /></Base>
);
export const UsersIcon = (p: P) => (
  <Base {...p}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7" /><path d="M18 14a6 6 0 0 1 3.5 6" /></Base>
);
export const ExpandIcon = (p: P) => (
  <Base {...p}><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" /></Base>
);
export const SlidersIcon = (p: P) => (
  <Base {...p}><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" /><circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></Base>
);
export const CalendarIcon = (p: P) => (
  <Base {...p}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></Base>
);
export const MoonIcon = (p: P) => (
  <Base {...p}><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></Base>
);
