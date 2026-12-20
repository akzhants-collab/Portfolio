import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Reports" };

export default function Page() {
  return (
    <ComingSoon title="Reports" stage={4}>
      Cohort retention, the trial-to-paid funnel and new vs churned MRR, with a date range and a PDF export.
    </ComingSoon>
  );
}
