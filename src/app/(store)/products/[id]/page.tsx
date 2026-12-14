import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AddToCartButton } from "@/components/store/add-to-cart-button";
import { ProductImage } from "@/components/store/product-grid";
import { StockBadge } from "@/components/store/stock-badge";
import { Substitutes } from "@/components/store/substitutes";
import { Skeleton } from "@/components/ui/skeleton";
import { getCart, getProduct } from "@/lib/catalogue";

export async function generateMetadata({ params }: PageProps<"/products/[id]">): Promise<Metadata> {
  const product = await getProduct((await params).id);
  return { title: product?.name ?? "Page not found" };
}

export default function ProductPage({ params }: PageProps<"/products/[id]">) {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <Detail params={params} />
    </Suspense>
  );
}

async function Detail({ params }: Pick<PageProps<"/products/[id]">, "params">) {
  const [product, cart] = await Promise.all([getProduct((await params).id), getCart()]);
  if (!product) notFound();

  return (
    <article className="flex flex-col gap-4">
      <Link href={`/products?category=${product.category.slug}`} className="self-start text-primary underline">
        ← {product.category.name}
      </Link>
      <div className="grid gap-6 md:grid-cols-2">
        <ProductImage product={product} sizes="(min-width: 768px) 560px, 100vw" eager />
        <div className="flex flex-col items-start gap-2">
          <h1 className="text-2xl font-bold">{product.name}</h1>
          <p className="text-muted-foreground">{product.unit}</p>
          <p className="text-xl font-bold">Rs {product.price}</p>
          <StockBadge stock={product.stock} />
          <AddToCartButton
            productId={product.id}
            name={product.name}
            stock={product.stock}
            inCart={cart && (cart.get(product.id) ?? 0)}
            label="Add to cart"
          />
        </div>
      </div>
      {product.stock === 0 && <Substitutes productId={product.id} />}
    </article>
  );
}
