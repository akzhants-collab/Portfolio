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

export const SeatIcon = (p: P) => (
  <Base {...p}><path d="M7 4v8a2 2 0 0 0 2 2h7" /><path d="M7 14l-1 6" /><path d="M16 14l2 6" /><path d="M10 14h8a2 2 0 0 1 0 4H9" /></Base>
);
export const GearIcon = (p: P) => (
  <Base {...p}><circle cx="6" cy="6" r="2" /><circle cx="12" cy="6" r="2" /><circle cx="18" cy="6" r="2" /><circle cx="6" cy="18" r="2" /><circle cx="12" cy="18" r="2" /><path d="M6 8v8M12 8v8M18 8v4H6" /></Base>
);
export const FuelIcon = (p: P) => (
  <Base {...p}><path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16" /><path d="M3 21h12" /><path d="M14 9h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V8l-3-3" /><path d="M7 8h4" /></Base>
);
export const BoltIcon = (p: P) => (
  <Base {...p}><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" /></Base>
);
export const GaugeIcon = (p: P) => (
  <Base {...p}><path d="M12 14l4-4" /><path d="M3.3 18a10 10 0 1 1 17.4 0" /><circle cx="12" cy="14" r="1" /></Base>
);
export const BagIcon = (p: P) => (
  <Base {...p}><rect x="5" y="7" width="14" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" /><path d="M9 20v1M15 20v1" /></Base>
);
export const DoorIcon = (p: P) => (
  <Base {...p}><path d="M5 21V8l7-5h7v18z" /><path d="M5 13h14" /><path d="M15 16h2" /></Base>
);
export const StarIcon = (p: P) => (
  <Base fill="currentColor" stroke="none" {...p}><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" /></Base>
);
export const CheckIcon = (p: P) => (
  <Base {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></Base>
);
export const ArrowRightIcon = (p: P) => (
  <Base {...p}><path d="M5 12h14M13 6l6 6-6 6" /></Base>
);
export const ArrowLeftIcon = (p: P) => (
  <Base {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></Base>
);
export const ChevronLeftIcon = (p: P) => (
  <Base {...p}><path d="M15 6l-6 6 6 6" /></Base>
);
export const ChevronRightIcon = (p: P) => (
  <Base {...p}><path d="M9 6l6 6-6 6" /></Base>
);
export const CalendarIcon = (p: P) => (
  <Base {...p}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></Base>
);
export const PinIcon = (p: P) => (
  <Base {...p}><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></Base>
);
export const ShieldIcon = (p: P) => (
  <Base {...p}><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-4.5" /></Base>
);
export const ClockIcon = (p: P) => (
  <Base {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Base>
);
export const MenuIcon = (p: P) => (
  <Base {...p}><path d="M4 7h16M4 12h16M4 17h16" /></Base>
);
export const XIcon = (p: P) => (
  <Base {...p}><path d="M6 6l12 12M18 6L6 18" /></Base>
);
export const SearchIcon = (p: P) => (
  <Base {...p}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></Base>
);
export const SlidersIcon = (p: P) => (
  <Base {...p}><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" /><circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></Base>
);
export const PhoneIcon = (p: P) => (
  <Base {...p}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></Base>
);
export const CarIcon = (p: P) => (
  <Base {...p}><path d="M5 17H3v-5l2-5h11l3 5h2v5h-2" /><path d="M9 17h6" /><circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" /><path d="M5 12h14" /></Base>
);
export const SparkIcon = (p: P) => (
  <Base {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8" /></Base>
);
