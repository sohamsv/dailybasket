import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthForm } from "@/components/checkout/auth-form";
import { Skeleton } from "@/components/ui/skeleton";
import { getSession } from "@/lib/auth";
import { safeNext } from "@/lib/safe-next";

export const metadata: Metadata = { title: "Sign up" };

export default function SignUpPage({ searchParams }: PageProps<"/signup">) {
  return (
    <Suspense fallback={<Skeleton className="mx-auto h-80 w-full max-w-sm" />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: Pick<PageProps<"/signup">, "searchParams">) {
  const { user } = await getSession();
  if (user) redirect("/");
  return <AuthForm mode="signup" next={safeNext((await searchParams).next)} />;
}
