import type { IconName } from "./icons";

export const NAV: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Overview", icon: "home" },
  { href: "/revenue", label: "Revenue", icon: "chart" },
  { href: "/payments", label: "Payments", icon: "receipt" },
  { href: "/customers", label: "Customers", icon: "users" },
  { href: "/subscriptions", label: "Subscriptions", icon: "card" },
  { href: "/reports", label: "Reports", icon: "doc" },
  { href: "/settings", label: "Settings", icon: "gear" },
];

export const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
