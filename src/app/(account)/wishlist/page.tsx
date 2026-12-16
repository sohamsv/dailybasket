import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/store/empty-state";
import { ProductGrid } from "@/components/store/product-grid";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/auth";
import { getCart, type Product } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Saved items" };

export default function WishlistPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Saved items</h1>
      <Suspense fallback={<Skeleton className="h-64" />}>
        <Saved />
      </Suspense>
    </div>
  );
}

async function Saved() {
  const { db, user } = await requireUser("/wishlist");
  const [saved, cart] = await Promise.all([
    db
      .from("wishlist_items")
      .select("created_at, product:products!inner(id, name, unit, price, stock, image, category:categories!inner(name, slug))")
      .eq("user_id", user.id)
      .eq("product.active", true)
      .order("created_at", { ascending: false }),
    getCart(),
  ]);
  if (saved.error) throw new Error(saved.error.message);
  const products = (saved.data as unknown as { product: Product }[]).map((row) => row.product);
  if (!products.length) return <EmptyState message="Nothing saved yet. Tap the heart on a product to keep it here." actionLabel="Browse products" href="/products" />;
  return <ProductGrid products={products} cart={cart} />;
}
