const BASE = "http://site.invalid";

/** Returns `next` only if it is a path on this site; otherwise "/". */
export function safeNext(next: unknown): string {
  if (typeof next !== "string" || !next.startsWith("/")) return "/";
  const url = new URL(next, BASE);
  const path = url.pathname + url.search;
  return url.origin === BASE && !path.startsWith("//") ? path : "/";
}
