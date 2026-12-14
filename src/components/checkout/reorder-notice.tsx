import Link from "next/link";
import { Substitutes } from "@/components/store/substitutes";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { requireUser } from "@/lib/auth";

type Params = Record<string, string | string[] | undefined>;

const ids = (value: Params[string]) =>
  typeof value === "string" ? value.split(",").map(Number).filter(Number.isInteger) : [];

/** What "Buy again" did. Names come from the shopper's own order, so hidden products can still be named. */
export async function ReorderNotice({ params }: { params: Params }) {
  const orderId = Number(params.from);
  if (!Number.isInteger(orderId) || orderId < 1) return null;
  const { db, user } = await requireUser("/cart");
  const { data } = await db.from("orders").select("number, order_items(product_id, name)").eq("id", orderId).eq("user_id", user.id).maybeSingle();
  if (!data) return null;

  const added = Number(params.added) || 0;
  const [skipped, partial] = [ids(params.skipped), ids(params.partial)];
  const named = (list: number[]) => data.order_items.filter((item) => list.includes(item.product_id));

  return (
    <div className="flex flex-col gap-3">
      <Alert role="status">
        <AlertDescription>
          <p>
            {added} {added === 1 ? "item" : "items"} added to your basket from order #{data.number}.
          </p>
          {named(skipped).map((item) => (
            <p key={item.product_id}>Not added: {item.name} is out of stock or no longer sold.</p>
          ))}
          {named(partial).map((item) => (
            <p key={item.product_id}>{item.name}: not all could be added, because of limited stock.</p>
          ))}
          <Link href="/cart" className="underline">
            Dismiss
          </Link>
        </AlertDescription>
      </Alert>
      {named(skipped).map((item) => (
        <Substitutes key={item.product_id} productId={item.product_id} title={`Instead of ${item.name}`} />
      ))}
    </div>
  );
}
