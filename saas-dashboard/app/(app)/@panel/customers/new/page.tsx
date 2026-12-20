import { Suspense } from "react";
import { SidePanel, PanelSkeleton } from "@/components/customers/SidePanel";
import { CustomerEditor } from "@/components/customers/CustomerEditor";

export default function Panel({ searchParams }: PageProps<"/customers/new">) {
  return (
    <SidePanel searchParams={searchParams} label="Add customer">
      <Suspense fallback={<PanelSkeleton />}>
        <CustomerEditor searchParams={searchParams} />
      </Suspense>
    </SidePanel>
  );
}
