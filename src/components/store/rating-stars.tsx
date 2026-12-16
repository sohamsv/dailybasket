import type { Rating } from "@/lib/catalogue";

/** Stars with the number and count beside them; the whole thing is read as one sentence. */
export function RatingStars({ rating }: { rating?: Rating }) {
  if (!rating) return null;
  const label = `Rated ${rating.average} out of 5 from ${rating.total} ${rating.total === 1 ? "review" : "reviews"}`;
  return (
    <span role="img" aria-label={label} className="flex items-center gap-1 text-sm font-semibold text-warning-foreground">
      <span aria-hidden>★</span>
      <span aria-hidden>
        {rating.average} <span className="font-normal text-muted-foreground">({rating.total})</span>
      </span>
    </span>
  );
}
