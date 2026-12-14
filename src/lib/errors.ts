export const MESSAGES = {
  EMAIL_IN_USE: "An account with this email already exists.",
  BAD_CREDENTIALS: "Email or password is incorrect.",
  NOT_LOGGED_IN: "Please log in again.",
  ITEM_UNAVAILABLE: "This item is no longer sold.",
  OUT_OF_STOCK: "No more of this item is available.",
  ADDRESS_INVALID: "Please enter a full address and a 6-digit pincode.",
  CART_EMPTY: "Your basket is empty.",
  SLOT_CLOSED: "That slot has closed. Please pick another.",
  SLOT_FULL: "That slot has just filled up. Please pick another.",
  UNKNOWN: "Something went wrong. Please try again.",
} as const;

export type ErrorCode = keyof typeof MESSAGES;

export type FormState = { code?: ErrorCode; fieldErrors?: Record<string, string> };

/** The message for a failed `place_order`, using the detail the database sends with some codes. */
export function orderMessage(code: string, detail: string | null | undefined): string {
  if (code === "ITEM_UNAVAILABLE") return `${detail} is no longer sold. Please remove it.`;
  if (code === "OUT_OF_STOCK" && detail) {
    const { item, left } = JSON.parse(detail) as { item: string; left: number };
    return `Only ${left} of ${item} left. Please update your basket.`;
  }
  if (code === "BELOW_MINIMUM") return `Add Rs ${Number(detail)} more to check out.`;
  if (code === "PRICE_CHANGED") return `Prices have changed. Your new total is Rs ${Number(detail)}.`;
  return code in MESSAGES ? MESSAGES[code as ErrorCode] : MESSAGES.UNKNOWN;
}
