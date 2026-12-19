"use client";

import { useState } from "react";
import { EMAIL_RE } from "@/lib/booking";
import { saveLocal } from "@/lib/storage";
import { CheckIcon } from "./Icons";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  if (done)
    return (
      <p className="flex items-center gap-3 rounded-2xl bg-emerald-400/15 px-5 py-4 text-emerald-200">
        <CheckIcon className="flex-none" /> Subscribed! The next hot deals will arrive at {email}.
      </p>
    );

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!EMAIL_RE.test(email.trim())) return setError("Please enter a valid email");
        saveLocal("requests", { type: "newsletter", email });
        setDone(true);
      }}
      className="w-full max-w-md"
    >
      <div className="flex gap-2 rounded-full border border-white/20 bg-black/30 p-1.5 focus-within:border-accent-400">
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
          placeholder="you@example.com"
          aria-label="Email"
          className="min-w-0 flex-1 bg-transparent px-4 outline-none placeholder:text-white/40"
        />
        <button type="submit" className="rounded-full bg-accent-400 px-5 py-3 text-sm font-bold text-ink-950 hover:bg-accent-300">
          Subscribe
        </button>
      </div>
      {error && <p className="mt-2 pl-4 text-[13px] text-red-300">{error}</p>}
    </form>
  );
}
