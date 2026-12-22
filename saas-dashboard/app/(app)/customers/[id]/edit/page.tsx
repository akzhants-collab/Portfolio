import type { Metadata } from "next";
import { CustomersList } from "@/components/customers/CustomersList";

export const metadata: Metadata = { title: "Edit customer" };

export default function Page({ params, searchParams }: PageProps<"/customers/[id]/edit">) {
  return <CustomersList searchParams={searchParams} selectedId={params.then((p) => p.id)} />;
}
