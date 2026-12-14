import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CategoryFilter } from "@/components/store/category-filter";
import { EmptyState } from "@/components/store/empty-state";
import { ProductGrid, ProductGridSkeleton } from "@/components/store/product-grid";
import { Button } from "@/components/ui/button";
import { getCart, getCategories, listProducts } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Products" };

const PAGE = 12;

export default function ProductsPage({ searchParams }: PageProps<"/products">) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Products</h1>
      <Suspense fallback={<ProductGridSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/products">, "searchParams">) {
  const params = await searchParams;
  const text = (value: string | string[] | undefined) => (typeof value === "string" ? value.trim() : "");
  const q = text(params.q).slice(0, 80);
  const categories = await getCategories();
  // Unknown values are ignored.
  const category = categories.find((c) => c.slug === text(params.category))?.slug ?? "";
  const show = Math.min(Math.max(Number(text(params.show)) || PAGE, PAGE), 480);
  const [{ products, total }, cart] = await Promise.all([listProducts({ q, category, limit: show }), getCart()]);

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-start">
      <CategoryFilter categories={categories} selected={category} q={q} />
      <div className="flex flex-1 flex-col gap-3">
        <p role="status" className="text-sm text-muted-foreground">
          {total} {total === 1 ? "product" : "products"}
        </p>
        {products.length ? (
          <ProductGrid products={products} cart={cart} />
        ) : (
          <EmptyState
            message={q ? `No products match "${q}". Check the spelling or try another category.` : "No products found."}
            actionLabel="Clear search and filter"
            href="/products"
          />
        )}
        {total > products.length && (
          <Button asChild variant="outline" className="self-center">
            <Link
              href={{ pathname: "/products", query: { ...(q && { q }), ...(category && { category }), show: show + PAGE } }}
              scroll={false}
            >
              Load more
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
