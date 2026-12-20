import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Subscriptions" };

export default function Page() {
  return (
    <ComingSoon title="Subscriptions" stage={4}>
      Every subscription with its plan, seats, renewal date and status.
    </ComingSoon>
  );
}
