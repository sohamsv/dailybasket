import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ProductGrid, ProductGridSkeleton } from "@/components/store/product-grid";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getSession } from "@/lib/auth";
import { getCart, getCategories, popularProducts, usualProducts } from "@/lib/catalogue";

// Category photos kept with the app (public/home), credited in docs/image-credits.md.
const PHOTOS = new Set(["fruits-veg", "dairy", "staples", "snacks", "beverages", "household"]);
// The ring is a fixed colour: the card colour turns near-black in dark mode and the ring disappeared.
const ROUND = "rounded-full border-4 object-cover shadow-md";
const HERO_RING = "border-white";
const CATEGORY_RING = "border-primary";

export default function Home() {
  return (
    <div className="flex flex-col gap-8">
      <section className="flex items-center justify-between gap-6 overflow-hidden rounded-3xl bg-accent p-6 text-accent-foreground md:p-10">
        <div className="flex flex-col items-start gap-3">
          <h1 className="text-3xl leading-tight font-extrabold tracking-tight md:max-w-md md:text-5xl">Fill your basket. Pick your slot.</h1>
          <p>Fresh groceries, at the time you choose.</p>
          <Button asChild size="lg" className="rounded-xl bg-foreground px-6 font-bold text-background hover:bg-foreground/85">
            <Link href="/products">Shop now</Link>
          </Button>
        </div>
        <div className="hidden shrink-0 items-center gap-4 md:flex">
          <Image src="/home/hero-tomato.jpg" alt="" width={420} height={420} loading="eager" className={`size-52 ${ROUND} ${HERO_RING}`} />
          <Image src="/home/hero-juice.jpg" alt="" width={420} height={420} loading="eager" className={`size-40 ${ROUND} ${HERO_RING}`} />
        </div>
      </section>
      <Suspense>
        <Usual />
      </Suspense>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-extrabold">Shop by category</h2>
        <Suspense fallback={<Skeleton className="h-28" />}>
          <Categories />
        </Suspense>
      </section>
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold">Popular picks</h2>
          <Link href="/products" className="font-semibold text-primary underline">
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
    <ul className="grid grid-cols-3 gap-4 md:grid-cols-6">
      {categories.map((category) => (
        <li key={category.slug}>
          <Link href={`/products?category=${category.slug}`} className="group flex flex-col items-center gap-2 rounded-2xl py-1 text-center text-sm font-semibold">
            {PHOTOS.has(category.slug) ? (
              <Image
                src={`/home/${category.slug}.jpg`}
                alt=""
                width={260}
                height={260}
                className={`aspect-square size-24 transition-transform group-hover:scale-105 md:size-32 ${ROUND} ${CATEGORY_RING}`}
              />
            ) : (
              <span className={`size-24 bg-secondary md:size-32 ${ROUND} ${CATEGORY_RING}`} />
            )}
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

/** Only for signed-in shoppers who have ordered before. */
async function Usual() {
  const { user } = await getSession();
  if (!user) return null;
  const [products, cart] = await Promise.all([usualProducts(user.id), getCart()]);
  if (!products.length) return null;
  return (
    <section aria-label="Your usual items" className="flex flex-col gap-3">
      <h2 className="text-xl font-extrabold">Your usual items</h2>
      <ProductGrid products={products} cart={cart} />
    </section>
  );
}
