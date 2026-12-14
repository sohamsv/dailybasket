import { Badge } from "@/components/ui/badge";

/** "Low stock" means 5 or fewer. */
export function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) return <Badge variant="destructive">Out of stock</Badge>;
  if (stock <= 5) return <Badge variant="outline">Only {stock} left</Badge>;
  return <Badge variant="secondary">In stock</Badge>;
}
