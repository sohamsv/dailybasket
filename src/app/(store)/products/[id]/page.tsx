import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AddToCartButton } from "@/components/store/add-to-cart-button";
import { ProductImage } from "@/components/store/product-grid";
import { StockBadge } from "@/components/store/stock-badge";
import { RatingStars } from "@/components/store/rating-stars";
import { ReviewForm } from "@/components/store/review-form";
import { Substitutes } from "@/components/store/substitutes";
import { WishlistButton } from "@/components/store/wishlist-button";
import { Skeleton } from "@/components/ui/skeleton";
import { canReview, getCart, getProduct, getRatings, getReviews, getWishlist } from "@/lib/catalogue";
import { getSession } from "@/lib/auth";
import { placedAt } from "@/lib/format";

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
  const [product, cart, wishlist, { user }] = await Promise.all([getProduct((await params).id), getCart(), getWishlist(), getSession()]);
  if (!product) notFound();
  const [ratings, reviews, mayReview] = await Promise.all([getRatings([product.id]), getReviews(product.id), canReview(product.id)]);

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
          <RatingStars rating={ratings.get(product.id)} />
          <StockBadge stock={product.stock} />
          <div className="flex items-center gap-2">
            <AddToCartButton
              productId={product.id}
              name={product.name}
              stock={product.stock}
              inCart={cart && (cart.get(product.id) ?? 0)}
              label="Add to cart"
            />
            <WishlistButton productId={product.id} name={product.name} saved={wishlist && wishlist.has(product.id)} />
          </div>
        </div>
      </div>
      {product.stock === 0 && <Substitutes productId={product.id} />}
      <section aria-label="Reviews" className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">Reviews</h2>
        {reviews.length ? (
          <ul className="flex flex-col gap-2">
            {reviews.map((review) => (
              <li key={`${review.name}-${review.created_at}`} className="rounded-2xl border bg-card p-3">
                <p className="font-semibold">
                  <span aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(review.rating)}</span> {review.name}
                  {review.mine && " (you)"}
                </p>
                {review.body && <p>{review.body}</p>}
                <p className="text-sm text-muted-foreground">{placedAt(review.created_at)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">No reviews yet.</p>
        )}
        {mayReview ? (
          <ReviewForm productId={product.id} name={product.name} />
        ) : (
          user && <p className="text-sm text-muted-foreground">You can review this product once an order with it has been delivered.</p>
        )}
      </section>
    </article>
  );
}
