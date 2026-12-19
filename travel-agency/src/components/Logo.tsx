import Link from "next/link";
import { GlobeIcon } from "./Icons";

export default function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="Wayfare home">
      <GlobeIcon width={30} height={30} className="transition-transform duration-500 group-hover:rotate-180" />
      <span className="text-[15px] font-bold tracking-[0.28em]">WAYFARE</span>
    </Link>
  );
}
