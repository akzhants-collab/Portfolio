import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import RequestForm from "@/components/RequestForm";

export const metadata: Metadata = {
  title: "Leave a request",
  description: "Tell us where and when you want to go, and a travel expert will put together a trip for you within 15 minutes.",
};

export default function RequestPage() {
  return (
    <section className="relative min-h-svh">
      <div className="fixed inset-0">
        <Image
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2400&q=80"
          alt=""
          fill
          preload
          sizes="100vw"
          className="kenburns object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,9,15,.92)_0%,rgba(7,9,15,.7)_55%,rgba(7,9,15,.45)_100%)]" />
      </div>
      <div className="relative grid gap-10 px-5 pb-16 pt-[110px] sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:px-16 lg:pt-[150px] xl:gap-20">
        <div className="lg:pt-6">
          <p className="rise flex items-center gap-3 text-lg">
            <span className="h-[3px] w-8 bg-white" />
            Tour selection
          </p>
          <h1 className="rise mt-3 font-display text-[64px] leading-[0.9] sm:text-[96px]" style={{ animationDelay: "90ms" }}>
            LET US PLAN
            <br />
            YOUR TRIP
          </h1>
          <p className="rise mt-5 max-w-md leading-relaxed text-white/80" style={{ animationDelay: "180ms" }}>
            Not sure where to go yet? Tell us your dates and budget. A travel expert will call or message you within 15
            minutes with two or three options that fit.
          </p>
          <ul className="rise mt-8 space-y-3 text-sm text-white/85" style={{ animationDelay: "270ms" }}>
            {["Free, with no obligation to book", "Hotels checked by our team in person", "Support 24/7 during the trip"].map(
              (t) => (
                <li key={t} className="flex items-center gap-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent-400" />
                  {t}
                </li>
              ),
            )}
          </ul>
        </div>
        <Suspense fallback={<div className="glass h-[640px] rounded-3xl" />}>
          <RequestForm />
        </Suspense>
      </div>
    </section>
  );
}
