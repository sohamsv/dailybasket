import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CategoryFilter } from "@/components/store/category-filter";
import { SortBar } from "@/components/store/sort-bar";
import { EmptyState } from "@/components/store/empty-state";
import { ProductGrid, ProductGridSkeleton } from "@/components/store/product-grid";
import { Button } from "@/components/ui/button";
import { getCart, getCategories, listProducts } from "@/lib/catalogue";
import { filterQuery, parseFilters } from "@/lib/filters";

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
  const categories = await getCategories();
  // Unknown values are ignored.
  const filters = parseFilters(params, categories);
  const { q, category } = filters;
  const show = Math.min(Math.max(Number(typeof params.show === "string" ? params.show : "") || PAGE, PAGE), 480);
  const [{ products, total }, cart] = await Promise.all([listProducts({ ...filters, limit: show }), getCart()]);

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-start">
      <CategoryFilter categories={categories} selected={category} q={q} />
      <div className="flex flex-1 flex-col gap-3">
        <SortBar filters={filters} />
        <p role="status" className="text-sm text-muted-foreground">
          {total} {total === 1 ? "product" : "products"}
        </p>
        {products.length ? (
          <ProductGrid products={products} cart={cart} />
        ) : (
          <EmptyState
            message={q ? `No products match "${q}". Check the spelling or try another category.` : "No products match these filters."}
            actionLabel="Clear search and filter"
            href="/products"
          />
        )}
        {total > products.length && (
          <Button asChild variant="outline" className="self-center">
            <Link
              href={{ pathname: "/products", query: { ...filterQuery(filters), show: show + PAGE } }}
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
