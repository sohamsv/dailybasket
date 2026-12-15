import type { Metadata } from "next";
import { Suspense } from "react";
import { RecipeTabs } from "@/components/checkout/recipe-form";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Recipe to cart" };

export default function RecipePage() {
  return (
    <div className="flex max-w-[640px] flex-col gap-4">
      <h1 className="text-2xl font-bold">What are you cooking?</h1>
      <Suspense fallback={<Skeleton className="h-24" />}>
        <Content />
      </Suspense>
    </div>
  );
}

async function Content() {
  await requireUser("/recipe");
  return <RecipeTabs />;
}
