"use client";

import { useState } from "react";
import { PHONE_RE } from "@/lib/booking";
import { saveLocal } from "@/lib/storage";
import { inputCls } from "./BookingWizard";
import { CheckIcon } from "./Icons";

const TOPICS = ["Choose a tour", "My booking", "Visa and documents", "Something else"];

export default function ContactForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState("");
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);

  const errors = {
    name: tried && name.trim().length < 2 ? "Please tell us your name" : "",
    phone: tried && !PHONE_RE.test(phone.trim()) ? "Please enter a phone number" : "",
  };

  if (sent)
    return (
      <div className="glass rise rounded-3xl p-8 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-400 text-ink-950">
          <CheckIcon width={32} height={32} strokeWidth={2.5} />
        </span>
        <p className="mt-5 font-display text-4xl">Message sent</p>
        <p className="mt-2 text-white/70">Thank you, {name.trim().split(" ")[0]}. We will call you back within 15 minutes.</p>
      </div>
    );

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (name.trim().length < 2 || !PHONE_RE.test(phone.trim())) return;
        saveLocal("requests", { type: "contact", name, phone, topic, message });
        setSent(true);
      }}
      className="glass space-y-5 rounded-3xl p-6 sm:p-8"
    >
      <h2 className="font-display text-4xl">Write to us</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm text-white/75">Name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={inputCls(errors.name)} />
          {errors.name && <span className="mt-1.5 block text-[13px] text-red-300">{errors.name}</span>}
        </label>
        <label className="block">
          <span className="mb-2 block text-sm text-white/75">Phone</span>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            type="tel"
            autoComplete="tel"
            placeholder="+7 701 123 45 67"
            className={inputCls(errors.phone)}
          />
          {errors.phone && <span className="mt-1.5 block text-[13px] text-red-300">{errors.phone}</span>}
        </label>
      </div>
      <div>
        <span className="mb-2 block text-sm text-white/75">Topic</span>
        <div className="flex flex-wrap gap-2">
          {TOPICS.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={topic === t}
              onClick={() => setTopic(t)}
              className={`rounded-full border px-3.5 py-2 text-[13px] transition-colors ${
                topic === t ? "border-accent-400 bg-accent-400 font-semibold text-ink-950" : "border-white/15 hover:border-white/40"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      <label className="block">
        <span className="mb-2 block text-sm text-white/75">Message (optional)</span>
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} className={`${inputCls()} h-auto resize-none py-3`} />
      </label>
      <button type="submit" className="w-full rounded-full bg-accent-400 py-4 font-bold text-ink-950 hover:bg-accent-300">
        Send message
      </button>
    </form>
  );
}
