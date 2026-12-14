import Link from "next/link";
import { Button } from "@/components/ui/button";

type Props = { categories: { name: string; slug: string }[]; selected: string; q: string };

/** Chips that scroll sideways on a phone, a list on a laptop. The choice lives in the address. */
export function CategoryFilter({ categories, selected, q }: Props) {
  return (
    <nav aria-label="Categories" className="flex gap-2 overflow-x-auto pb-1 md:w-48 md:shrink-0 md:flex-col">
      {[{ name: "All", slug: "" }, ...categories].map((category) => (
        <Button asChild key={category.slug} variant={category.slug === selected ? "default" : "outline"} className="md:justify-start">
          <Link
            href={{ pathname: "/products", query: { ...(q && { q }), ...(category.slug && { category: category.slug }) } }}
            aria-current={category.slug === selected ? "true" : undefined}
          >
            {category.name}
          </Link>
        </Button>
      ))}
    </nav>
  );
}
