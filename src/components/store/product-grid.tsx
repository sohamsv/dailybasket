import Image from "next/image";
import Link from "next/link";
import { AddToCartButton } from "@/components/store/add-to-cart-button";
import { StockBadge } from "@/components/store/stock-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Product } from "@/lib/catalogue";
import { imageUrl } from "@/lib/images";

const GRID = "grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4";

export function ProductGrid({ products, cart }: { products: Product[]; cart: Map<number, number> | null }) {
  return (
    <ul className={GRID}>
      {products.map((product) => (
        <li key={product.id}>
          <Card className="h-full py-3">
            <CardContent className="flex h-full flex-col items-start gap-1 px-3">
              <Link href={`/products/${product.id}`} className="w-full">
                <ProductImage product={product} sizes="(min-width: 1024px) 270px, 45vw" />
                <span className="mt-2 block font-medium">{product.name}</span>
              </Link>
              <span className="text-sm text-muted-foreground">{product.unit}</span>
              <span className="font-bold">Rs {product.price}</span>
              <StockBadge stock={product.stock} />
              <div className="mt-auto pt-2">
                <AddToCartButton
                  productId={product.id}
                  name={product.name}
                  stock={product.stock}
                  inCart={cart && (cart.get(product.id) ?? 0)}
                />
              </div>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}

export function ProductImage({ product, sizes, eager }: { product: Product; sizes: string; eager?: boolean }) {
  const faded = product.stock === 0 ? "opacity-50" : "";
  if (!product.image) return <div className={`aspect-square w-full rounded-md bg-muted ${faded}`} />;
  return (
    // The name sits beside the image, so it needs no description of its own.
    <Image
      src={imageUrl(product.image)}
      alt=""
      width={600}
      height={600}
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      className={`aspect-square w-full rounded-md object-cover ${faded}`}
    />
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className={GRID}>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className="h-72" />
      ))}
    </div>
  );
}
