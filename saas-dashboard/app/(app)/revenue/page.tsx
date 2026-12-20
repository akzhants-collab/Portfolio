import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Revenue" };

export default function Page() {
  return (
    <ComingSoon title="Revenue" stage={4}>
      Payment history, collected and refunded money, MRR movements by month and an export.
    </ComingSoon>
  );
}
