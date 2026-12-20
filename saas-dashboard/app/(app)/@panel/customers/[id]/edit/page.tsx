import { Suspense } from "react";
import { SidePanel, PanelSkeleton } from "@/components/customers/SidePanel";
import { CustomerEditor } from "@/components/customers/CustomerEditor";

export default function Panel({ params, searchParams }: PageProps<"/customers/[id]/edit">) {
  return (
    <SidePanel searchParams={searchParams} label="Edit customer">
      <Suspense fallback={<PanelSkeleton />}>
        <CustomerEditor id={params.then((p) => p.id)} searchParams={searchParams} />
      </Suspense>
    </SidePanel>
  );
}
