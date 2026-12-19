const FAQ = [
  {
    q: "What do I need to rent a car?",
    a: "A valid driving licence held for at least 2 years, a passport or ID card, and a credit card in the driver's name for the deposit. International visitors may also need an International Driving Permit.",
  },
  {
    q: "Can I cancel or change my booking?",
    a: "Yes. Cancellation is free up to 48 hours before pick-up. You can change dates or the car at any time, subject to availability.",
  },
  {
    q: "Is insurance included?",
    a: "Every rental includes basic collision damage waiver and third-party liability. Add full coverage to reduce your excess to zero.",
  },
  {
    q: "Do you deliver cars to hotels?",
    a: "Yes, we deliver to any hotel in the city for a flat $25 fee, and pick the car up from the same place when your trip ends.",
  },
  {
    q: "Is there a mileage limit?",
    a: "Rentals include 300 km per day, which covers most trips. Additional kilometres are charged at $0.25 each.",
  },
];

export default function Faq() {
  return (
    <div className="divide-y divide-zinc-200 rounded-3xl bg-white px-6 ring-1 ring-zinc-200">
      {FAQ.map((item) => (
        <details key={item.q} className="group py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink-950 [&::-webkit-details-marker]:hidden">
            {item.q}
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-zinc-100 text-lg leading-none transition group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="mt-3 pr-10 leading-relaxed text-zinc-600">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
