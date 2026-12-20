import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Customers" };

export default function Page() {
  return (
    <ComingSoon title="Customers" stage={3}>
      Customer list with search, filters and sorting, a profile window with payment history, and adding or editing customers.
    </ComingSoon>
  );
}
