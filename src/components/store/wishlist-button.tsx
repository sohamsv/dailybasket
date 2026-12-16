"use client";

import { HeartIcon } from "lucide-react";
import Link from "next/link";
import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { toggleWishlist } from "@/actions/wishlist";
import { MESSAGES } from "@/lib/errors";

type Props = { productId: number; name: string; saved: boolean | null; className?: string };

const LOOK = "flex size-11 items-center justify-center rounded-full bg-card/90 text-foreground shadow-sm ring-1 ring-border hover:bg-secondary";

/** `saved` is null for visitors, who are sent to log in and back. */
export function WishlistButton({ productId, name, saved, className = "" }: Props) {
  const [pending, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(saved === true);

  if (saved === null) {
    return (
      <Link href={`/login?next=/products/${productId}`} aria-label={`Save for later: ${name}`} className={`${LOOK} ${className}`}>
        <HeartIcon className="size-5" aria-hidden />
      </Link>
    );
  }
  return (
    <button
      type="button"
      aria-label={`Save for later: ${name}`}
      aria-pressed={shown}
      disabled={pending}
      className={`${LOOK} ${className}`}
      onClick={() =>
        startTransition(async () => {
          setShown(!shown);
          const result = await toggleWishlist(productId);
          if (!result.ok) toast.error(MESSAGES[result.code]);
          else toast.success(result.saved ? `Saved ${name}` : `Removed ${name} from your saved items`);
        })
      }
    >
      <HeartIcon className={`size-5 ${shown ? "fill-primary text-primary" : ""}`} aria-hidden />
    </button>
  );
}
