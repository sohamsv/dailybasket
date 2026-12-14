import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductForm } from "@/components/admin/product-form";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Add product" };

export default function NewProductPage() {
  return (
    <div className="flex flex-col gap-4">
      <Link href="/admin/products" className="self-start text-primary underline">
        ← Products
      </Link>
      <h1 className="text-2xl font-bold">Add product</h1>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Content />
      </Suspense>
    </div>
  );
}

async function Content() {
  const { db } = await requireAdmin("/admin/products/new");
  const categories = await db.from("categories").select("id, name").order("id");
  return <ProductForm categories={categories.data ?? []} />;
}
