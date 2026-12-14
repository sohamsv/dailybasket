import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductForm } from "@/components/admin/product-form";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Edit product" };

export default function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  return (
    <div className="flex flex-col gap-4">
      <Link href="/admin/products" className="self-start text-primary underline">
        ← Products
      </Link>
      <h1 className="text-2xl font-bold">Edit product</h1>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Content params={params} />
      </Suspense>
    </div>
  );
}

async function Content({ params }: Pick<PageProps<"/admin/products/[id]">, "params">) {
  const { id } = await params;
  const { db } = await requireAdmin(`/admin/products/${encodeURIComponent(id)}`);
  if (!/^\d{1,18}$/.test(id)) notFound();
  const [product, categories] = await Promise.all([
    db.from("products").select("id, name, category_id, unit, price, stock, active, image").eq("id", id).maybeSingle(),
    db.from("categories").select("id, name").order("id"),
  ]);
  if (!product.data) notFound();
  // A new key after each save, so the fields show what was stored.
  return <ProductForm key={JSON.stringify(product.data)} product={product.data} categories={categories.data ?? []} />;
}
