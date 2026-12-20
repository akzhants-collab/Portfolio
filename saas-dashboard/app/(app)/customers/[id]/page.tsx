import type { Metadata } from "next";
import { CustomersList } from "@/components/customers/CustomersList";

export const metadata: Metadata = { title: "Customer" };

export default function Page({ params, searchParams }: PageProps<"/customers/[id]">) {
  return <CustomersList searchParams={searchParams} selectedId={params.then((p) => p.id)} />;
}
