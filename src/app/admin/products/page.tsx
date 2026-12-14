import type { Metadata } from "next";
import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireAdmin } from "@/lib/auth";
import { imageUrl } from "@/lib/images";

export const metadata: Metadata = { title: "Admin products" };

export default function AdminProductsPage({ searchParams }: PageProps<"/admin/products">) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Products</h1>
        <Button asChild>
          <Link href="/admin/products/new">Add product</Link>
        </Button>
      </div>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <List searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function List({ searchParams }: Pick<PageProps<"/admin/products">, "searchParams">) {
  const { db } = await requireAdmin("/admin/products");
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const category = Number(params.category) || 0;

  let query = db.from("products").select("id, name, unit, price, stock, active, image, category:categories(name)").order("name");
  if (q) query = query.ilike("name", `%${q.replace(/[\\%_]/g, "\\$&")}%`);
  if (category) query = query.eq("category_id", category);
  const [products, categories] = await Promise.all([query, db.from("categories").select("id, name").order("id")]);
  if (products.error) throw new Error(products.error.message);
  const rows = products.data as unknown as {
    id: number;
    name: string;
    unit: string;
    price: number;
    stock: number;
    active: boolean;
    image: string | null;
    category: { name: string };
  }[];

  return (
    <>
      {params.saved && (
        <Alert role="status">
          <AlertDescription>Product saved</AlertDescription>
        </Alert>
      )}
      <Form action="/admin/products" key={`${q}|${category}`} className="flex flex-wrap gap-2">
        <Input type="search" name="q" defaultValue={q} aria-label="Search products" placeholder="Search..." className="max-w-xs" />
        <select name="category" defaultValue={category} aria-label="Category" className="h-11 rounded-lg border border-input bg-background px-2.5">
          <option value={0}>All categories</option>
          {categories.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <Button type="submit" variant="outline">
          Filter
        </Button>
      </Form>
      {rows.length === 0 ? (
        <p className="py-8 text-center">No products found.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="hidden md:table-cell">Image</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="hidden md:table-cell">Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead className="hidden md:table-cell">Active</TableHead>
              <TableHead>
                <span className="sr-only">Edit</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((product) => (
              <TableRow key={product.id}>
                <TableCell className="hidden md:table-cell">
                  {product.image && <Image src={imageUrl(product.image)} alt="" width={44} height={44} className="rounded-md" />}
                </TableCell>
                <TableCell className="whitespace-normal">
                  {product.name}
                  <span className="block text-sm text-muted-foreground">
                    {product.unit}
                    {!product.active && " · Hidden"}
                  </span>
                </TableCell>
                <TableCell className="hidden md:table-cell">{product.category.name}</TableCell>
                <TableCell>Rs {product.price}</TableCell>
                <TableCell>{product.stock}</TableCell>
                <TableCell className="hidden md:table-cell">{product.active ? "Yes" : "No"}</TableCell>
                <TableCell>
                  <Button asChild variant="outline">
                    <Link href={`/admin/products/${product.id}`} aria-label={`Edit ${product.name}`}>
                      Edit
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </>
  );
}
