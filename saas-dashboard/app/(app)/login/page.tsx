import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div className="grid min-h-[560px] place-items-center py-8">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-accent to-[#64d2ff] text-2xl font-bold">M</div>
          <h1 className="text-2xl font-semibold tracking-tight">Sign in to Metrica</h1>
          <p className="mt-1 text-sm text-white/65">Signed-in users can add, edit and delete customers.</p>
        </div>
        <Suspense fallback={<div className="card skeleton h-[300px]" />}>
          <WithNext searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function WithNext({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const next = (await searchParams).next;
  return <LoginForm next={typeof next === "string" ? next : "/"} />;
}
