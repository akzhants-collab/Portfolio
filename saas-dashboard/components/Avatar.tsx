import { initials } from "@/lib/format";

const TINTS = ["#5e5ce6", "#0a84ff", "#30a8d0", "#c060f0", "#d9730d", "#34a853", "#bf4040", "#8e8e93"];

/** Round avatar: the photo when there is one, otherwise initials on a tint picked from the name. */
export function Avatar({ name, src, size = 34 }: { name: string; src?: string | null; size?: number }) {
  const tint = TINTS[[...name].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % TINTS.length];
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" />;
  }
  return (
    <span aria-hidden="true" className="grid shrink-0 place-items-center rounded-full font-semibold text-white"
          style={{ width: size, height: size, fontSize: size * 0.36, background: `linear-gradient(140deg, ${tint}, ${tint}99)` }}>
      {initials(name)}
    </span>
  );
}
