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
  COUPON_INVALID: "We don't recognise that code.",
  COUPON_EXPIRED: "This code has expired.",
  COUPON_NOT_FIRST: "This code is only for your first order.",
  COUPON_MINIMUM: "This code needs a basket above Rs 499.",
  NOT_FOUND: "We couldn't find that order.",
  CANNOT_CANCEL: "This order can no longer be cancelled.",
  STATUS_CHANGED: "This order was updated. The list has been refreshed.",
  BAD_STATUS: "That status change is not allowed.",
  CANNOT_REVIEW: "You can review a product after an order with it has been delivered.",
  REVIEW_INVALID: "Choose 1 to 5 stars. Your note can be up to 300 characters.",
  RESTOCK_INVALID: "Enter a whole number of 0 or more.",
  NOT_A_DISH: "Please enter the name of a dish.",
  AI_LIMIT: "You've reached the recipe limit. Please try again later.",
  AI_FAILED: "We couldn't fetch the ingredients. Please try again.",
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
