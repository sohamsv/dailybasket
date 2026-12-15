import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/auth";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <Guard>{children}</Guard>
    </Suspense>
  );
}

// Nothing of the admin area shows until the role is checked. Each page and action checks again.
async function Guard({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-start">
      <nav aria-label="Admin" className="flex flex-wrap gap-2 md:w-44 md:shrink-0 md:flex-col">
        <Button asChild variant="secondary" className="md:justify-start">
          <Link href="/admin">Dashboard</Link>
        </Button>
        <Button asChild variant="secondary" className="md:justify-start">
          <Link href="/admin/products">Products</Link>
        </Button>
        <Button asChild variant="secondary" className="md:justify-start">
          <Link href="/admin/slots">Slots</Link>
        </Button>
        <Button asChild variant="secondary" className="md:justify-start">
          <Link href="/admin/orders">Orders</Link>
        </Button>
        <Button asChild variant="ghost" className="md:justify-start">
          <Link href="/">View store</Link>
        </Button>
      </nav>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
