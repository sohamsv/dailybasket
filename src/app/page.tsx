import Link from "next/link";
import { Suspense } from "react";
import { ProductGrid, ProductGridSkeleton } from "@/components/store/product-grid";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCart, getCategories, popularProducts } from "@/lib/catalogue";

export default function Home() {
  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col items-start gap-3 rounded-lg bg-accent p-6 text-accent-foreground">
        <h1 className="text-2xl font-bold md:text-[32px]">Fill your basket. Pick your slot.</h1>
        <p>Fresh groceries, at the time you choose.</p>
        <Button asChild className="bg-foreground text-background hover:bg-foreground/85">
          <Link href="/products">Shop now</Link>
        </Button>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">Shop by category</h2>
        <Suspense fallback={<Skeleton className="h-24" />}>
          <Categories />
        </Suspense>
      </section>
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Popular picks</h2>
          <Link href="/products" className="font-medium text-primary underline">
            See all products
          </Link>
        </div>
        <Suspense fallback={<ProductGridSkeleton count={4} />}>
          <Popular />
        </Suspense>
      </section>
    </div>
  );
}

async function Categories() {
  const categories = await getCategories();
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-6">
      {categories.map((category) => (
        <li key={category.slug}>
          <Link
            href={`/products?category=${category.slug}`}
            className="flex min-h-16 items-center justify-center rounded-lg border bg-card p-3 text-center font-medium hover:bg-muted"
          >
            {category.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

async function Popular() {
  const [products, cart] = await Promise.all([popularProducts(), getCart()]);
  if (!products.length) return <p>No products yet.</p>;
  return <ProductGrid products={products} cart={cart} />;
}
