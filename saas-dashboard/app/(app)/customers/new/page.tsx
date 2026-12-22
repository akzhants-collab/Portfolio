import type { Metadata } from "next";
import { CustomersList } from "@/components/customers/CustomersList";

export const metadata: Metadata = { title: "Add customer" };

export default function Page({ searchParams }: PageProps<"/customers/new">) {
  return <CustomersList searchParams={searchParams} />;
}
