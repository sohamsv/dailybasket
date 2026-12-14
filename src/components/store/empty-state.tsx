import Link from "next/link";
import { Button } from "@/components/ui/button";

export function EmptyState({ message, actionLabel, href }: { message: string; actionLabel?: string; href?: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-center">
      <p>{message}</p>
      {href && (
        <Button asChild variant="outline">
          <Link href={href}>{actionLabel}</Link>
        </Button>
      )}
    </div>
  );
}
