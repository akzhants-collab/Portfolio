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
