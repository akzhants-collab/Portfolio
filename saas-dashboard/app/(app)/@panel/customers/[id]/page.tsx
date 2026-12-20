import { Suspense } from "react";
import { SidePanel, PanelSkeleton } from "@/components/customers/SidePanel";
import { CustomerProfile } from "@/components/customers/CustomerProfile";

export default function Panel({ params, searchParams }: PageProps<"/customers/[id]">) {
  return (
    <SidePanel searchParams={searchParams} label="Customer profile">
      <Suspense fallback={<PanelSkeleton />}>
        <CustomerProfile id={params.then((p) => p.id)} searchParams={searchParams} />
      </Suspense>
    </SidePanel>
  );
}
