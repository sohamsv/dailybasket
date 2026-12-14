import { ProductGrid } from "@/components/store/product-grid";
import { getCart, getSubstitutes } from "@/lib/catalogue";

/** Up to two in-stock products from the same category, closest in price. Renders nothing if there are none. */
export async function Substitutes({ productId, title = "You could try" }: { productId: number; title?: string }) {
  const [products, cart] = await Promise.all([getSubstitutes(productId), getCart()]);
  if (!products.length) return null;
  return (
    <section aria-label={title} className="flex flex-col gap-2">
      <h2 className="text-lg font-bold">{title}</h2>
      <ProductGrid products={products} cart={cart} />
    </section>
  );
}
