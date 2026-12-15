"use client";

import Form from "next/form";
import { useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";

export function SearchBox() {
  const q = useSearchParams().get("q") ?? "";
  return <SearchForm key={q} initial={q} />;
}

export function SearchForm({ initial = "" }: { initial?: string }) {
  return (
    <Form action="/products" role="search" className="order-last w-full pb-3 md:order-none md:min-w-0 md:max-w-md md:flex-1 md:pb-0">
      <Input type="search" name="q" defaultValue={initial} aria-label="Search groceries" placeholder="Search groceries..." className="rounded-xl bg-muted" />
    </Form>
  );
}
