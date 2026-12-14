import "server-only";
import { requireUser } from "@/lib/auth";

export const MINIMUM = 199;

export type CartLine = {
  quantity: number;
  product: { id: number; name: string; unit: string; price: number; stock: number; image: string | null; active: boolean };
};

/** The signed-in user's cart with current prices and stock. */
export async function getCartLines(next: string) {
  const { db, user } = await requireUser(next);
  const { data, error } = await db
    .from("cart_items")
    .select("quantity, product:products(id, name, unit, price, stock, image, active)")
    .eq("user_id", user.id);
  if (error) throw new Error(error.message);
  const lines = (data as unknown as CartLine[]).sort((a, b) => a.product.name.localeCompare(b.product.name));

  const available = lines.filter((line) => line.product.active && line.product.stock > 0);
  const total = Math.round(available.reduce((sum, l) => sum + l.product.price * l.quantity, 0) * 100) / 100;
  const blocked = lines.some((l) => !l.product.active || l.quantity > l.product.stock);
  return { db, lines, total, blocked };
}
