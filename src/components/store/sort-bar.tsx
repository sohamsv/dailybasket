import Form from "next/form";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SORTS, type Filters } from "@/lib/catalogue-types";
import { filterQuery } from "@/lib/filters";

/** Sort and filter controls. A plain form, so it works through the address like the category links. */
export function SortBar({ filters }: { filters: Filters }) {
  const active = filters.sort !== "name" || filters.inStock || filters.min !== null || filters.max !== null;
  return (
    <Form action="/products" className="flex flex-wrap items-end gap-3 rounded-2xl border bg-card p-3" aria-label="Sort and filter">
      {filters.q && <input type="hidden" name="q" value={filters.q} />}
      {filters.category && <input type="hidden" name="category" value={filters.category} />}
      <div className="flex flex-col gap-1">
        <label htmlFor="sort" className="text-sm font-semibold">
          Sort by
        </label>
        <select id="sort" name="sort" defaultValue={filters.sort} className="h-11 rounded-lg border border-input bg-card px-2.5 text-base md:text-sm">
          {Object.entries(SORTS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="min" className="text-sm font-semibold">
          Min price (Rs)
        </label>
        <Input id="min" name="min" inputMode="numeric" defaultValue={filters.min ?? ""} className="w-28" />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="max" className="text-sm font-semibold">
          Max price (Rs)
        </label>
        <Input id="max" name="max" inputMode="numeric" defaultValue={filters.max ?? ""} className="w-28" />
      </div>
      <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
        <input type="checkbox" name="stock" value="1" defaultChecked={filters.inStock} className="size-4 accent-primary" />
        In stock only
      </label>
      <Button type="submit">Apply</Button>
      {active && (
        <Button asChild variant="ghost">
          <Link href={{ pathname: "/products", query: filterQuery({ ...filters, sort: "name", inStock: false, min: null, max: null }) }}>Reset</Link>
        </Button>
      )}
    </Form>
  );
}
