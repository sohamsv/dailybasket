import { money } from "@/lib/format";

export type Day = { label: string; orders: number; amount: number };

/** Bars drawn with CSS. The same numbers sit in a table for screen readers. */
export function SalesChart({ days }: { days: Day[] }) {
  const top = Math.max(...days.map((d) => d.amount), 1);
  const short = (label: string) => new Date(`${label}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  return (
    <figure className="flex flex-col gap-2 rounded-lg border bg-card p-4">
      <figcaption className="font-bold">Sales, last {days.length} days</figcaption>
      <div aria-hidden className="flex h-40 items-end gap-2">
        {days.map((d) => (
          <div key={d.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
            <span className="text-xs font-semibold">{d.amount ? money(d.amount) : ""}</span>
            <div className="w-full rounded-t-md bg-primary" style={{ height: `${Math.max((d.amount / top) * 100, d.amount ? 4 : 1)}%` }} />
            <span className="text-xs text-muted-foreground">{short(d.label)}</span>
          </div>
        ))}
      </div>
      <table className="sr-only">
        <caption>Sales and orders for each day</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Orders</th>
            <th scope="col">Sales</th>
          </tr>
        </thead>
        <tbody>
          {days.map((d) => (
            <tr key={d.label}>
              <th scope="row">{short(d.label)}</th>
              <td>{d.orders}</td>
              <td>{money(d.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
