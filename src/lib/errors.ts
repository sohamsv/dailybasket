export const MESSAGES = {
  EMAIL_IN_USE: "An account with this email already exists.",
  BAD_CREDENTIALS: "Email or password is incorrect.",
  NOT_LOGGED_IN: "Please log in again.",
  ITEM_UNAVAILABLE: "This item is no longer sold.",
  OUT_OF_STOCK: "No more of this item is available.",
  UNKNOWN: "Something went wrong. Please try again.",
} as const;

export type ErrorCode = keyof typeof MESSAGES;

export type FormState = { code?: ErrorCode; fieldErrors?: Record<string, string> };
