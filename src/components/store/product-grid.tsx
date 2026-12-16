import Image from "next/image";
import Link from "next/link";
import { AddToCartButton } from "@/components/store/add-to-cart-button";
import { RatingStars } from "@/components/store/rating-stars";
import { StockBadge } from "@/components/store/stock-badge";
import { WishlistButton } from "@/components/store/wishlist-button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getRatings, getWishlist, type Product } from "@/lib/catalogue";
import { imageUrl } from "@/lib/images";

const GRID = "grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4";

export async function ProductGrid({ products, cart }: { products: Product[]; cart: Map<number, number> | null }) {
  const [wishlist, ratings] = await Promise.all([getWishlist(), getRatings(products.map((p) => p.id))]);
  return (
    <ul className={GRID}>
      {products.map((product) => (
        <li key={product.id}>
          <Card className="h-full rounded-2xl py-3 shadow-none ring-border transition-shadow hover:shadow-md">
            <CardContent className="flex h-full flex-col items-start gap-1 px-3">
              <div className="relative w-full">
                <Link href={`/products/${product.id}`} className="block w-full">
                  <ProductImage product={product} sizes="(min-width: 1024px) 270px, 45vw" />
                  <span className="mt-2 block leading-snug font-semibold">{product.name}</span>
                </Link>
                <WishlistButton productId={product.id} name={product.name} saved={wishlist && wishlist.has(product.id)} className="absolute top-1.5 right-1.5" />
              </div>
              <span className="text-sm text-muted-foreground">{product.unit}</span>
              <RatingStars rating={ratings.get(product.id)} />
              {/* Cards only mention stock when it matters; the product page always shows it. */}
              {product.stock <= 5 && <StockBadge stock={product.stock} />}
              <div className="mt-auto flex w-full flex-col gap-2 pt-2">
                <span className="text-base font-extrabold">Rs {product.price}</span>
                <AddToCartButton
                  outlined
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
