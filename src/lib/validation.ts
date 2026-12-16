import { z } from "zod";

const email = z.string().trim().email("Enter a valid email address.");

export const signUpSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(80, "Use 80 characters or fewer."),
  email,
  password: z.string().min(8, "Use at least 8 characters.").max(72, "Use 72 characters or fewer."),
});

export const logInSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
});

/** First message for each invalid field. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) result[String(issue.path[0])] ??= issue.message;
  return result;
}

const number = (schema: z.ZodNumber) =>
  z.string("This field is required.").trim().min(1, "This field is required.").transform(Number).pipe(schema);

export const productSchema = z.object({
  name: z.string().trim().min(1, "This field is required.").max(120, "Use 120 characters or fewer."),
  category_id: number(z.number("Choose a category.").int().positive("Choose a category.")),
  // The same rule as the database check on products.unit.
  unit: z.string().trim().regex(/^[0-9]+(\.[0-9]+)? (g|kg|ml|L|pcs)$/, "Use a number and a unit, like 500 g or 1 L."),
  price: number(z.number("Enter a number of 0 or more.").min(0, "Enter a number of 0 or more.").max(99_999_999, "That price is too high.")),
  stock: number(z.number("Enter a number of 0 or more.").int("Enter a whole number.").min(0, "Enter a number of 0 or more.").max(1_000_000, "That is too many.")),
});

export const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export const IMAGE_MAX_BYTES = 2 * 1024 * 1024;
export const IMAGE_MESSAGE = "Use a JPG, PNG or WebP image up to 2 MB.";

export const checkoutSchema = z.object({
  line: z.string().trim().min(3, "Enter your address.").max(200, "Use 200 characters or fewer."),
  city: z.string().trim().min(2, "Enter your city.").max(80, "Use 80 characters or fewer."),
  pincode: z.string().trim().regex(/^[0-9]{6}$/, "Enter a 6-digit pincode."),
  slot: z.string("Pick a slot.").transform(Number).pipe(z.number("Pick a slot.").int().positive("Pick a slot.")),
  total: z.string().transform(Number).pipe(z.number().min(0)),
  coupon: z.string().trim().max(40).default(""),
});

export const reviewSchema = z.object({
  product: z.string().transform(Number).pipe(z.number().int().positive()),
  rating: z.string().transform(Number).pipe(z.number().int().min(1).max(5)),
  body: z.string().trim().max(300).default(""),
});

export const restockSchema = z.object({
  id: z.string().transform(Number).pipe(z.number().int().positive()),
  stock: z.string().trim().min(1).transform(Number).pipe(z.number().int().min(0).max(1_000_000)),
});
