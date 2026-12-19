import Image from "next/image";

interface Props {
  image: string;
  alt: string;
  kicker: string;
  title: React.ReactNode;
  text?: string;
  /** Extra space at the bottom for content that overlaps the banner. */
  overlap?: boolean;
}

export default function PageHero({ image, alt, kicker, title, text, overlap = false }: Props) {
  return (
    <section className="relative flex min-h-[420px] items-end overflow-hidden lg:min-h-[480px]">
      <Image src={image} alt={alt} fill preload sizes="100vw" className="kenburns object-cover" />
      <div className="absolute inset-0 bg-[linear-gradient(0deg,#07090f_0%,rgba(7,9,15,.55)_50%,rgba(7,9,15,.4)_100%)]" />
      <div className={`relative w-full px-5 pt-32 sm:px-8 lg:px-16 ${overlap ? "pb-20" : "pb-12"}`}>
        <p className="rise flex items-center gap-3 text-lg">
          <span className="h-[3px] w-8 bg-white" />
          {kicker}
        </p>
        <h1 className="rise mt-2 font-display text-[60px] leading-[0.9] sm:text-[96px]" style={{ animationDelay: "90ms" }}>
          {title}
        </h1>
        {text && (
          <p className="rise mt-4 max-w-2xl leading-relaxed text-white/80" style={{ animationDelay: "180ms" }}>
            {text}
          </p>
        )}
      </div>
    </section>
  );
}
