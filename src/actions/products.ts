"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { refresh, revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import type { ErrorCode, FormState } from "@/lib/errors";
import { fieldErrors, IMAGE_MAX_BYTES, IMAGE_MESSAGE, IMAGE_TYPES, productSchema, restockSchema } from "@/lib/validation";

/** Adds a product, or edits the one named by the hidden `id` field. */
export async function saveProduct(_state: FormState, form: FormData): Promise<FormState> {
  const { db } = await requireAdmin("/admin/products");
  const id = Number(form.get("id")) || null;
  const parsed = productSchema.safeParse(Object.fromEntries(form));
  const file = form.get("image");
  const upload = file instanceof File && file.size > 0 ? file : null;

  const errors = parsed.success ? {} : fieldErrors(parsed.error);
  if (upload && (!IMAGE_TYPES[upload.type] || upload.size > IMAGE_MAX_BYTES)) errors.image = IMAGE_MESSAGE;
  if (!upload && !id) errors.image = "Choose an image.";
  if (!parsed.success || errors.image) return { fieldErrors: errors };

  const bucket = db.storage.from("product-images");
  let path: string | undefined;
  if (upload) {
    // A new path for every image, so caches never show the old one.
    path = `products/${randomUUID()}.${IMAGE_TYPES[upload.type]}`;
    const { error } = await bucket.upload(path, upload, { contentType: upload.type });
    if (error) {
      console.error("image upload failed:", error.message);
      return { code: "UNKNOWN" };
    }
  }

  const previous = id && path ? (await db.from("products").select("image").eq("id", id).single()).data?.image : null;
  const row = { ...parsed.data, active: form.get("active") === "on", ...(path && { image: path }) };
  const saved = id
    ? await db.from("products").update(row).eq("id", id).select("id")
    : await db.from("products").insert(row).select("id");

  if (saved.error || !saved.data.length) {
    console.error("saveProduct failed:", saved.error?.code);
    if (path) await bucket.remove([path]);
    return { code: "UNKNOWN" };
  }
  if (previous) await bucket.remove([previous]);

  revalidatePath("/", "layout");
  redirect("/admin/products?saved=1");
}

/** Sets a product's stock from the dashboard's low-stock list. */
export async function restockProduct(_state: { code?: ErrorCode }, form: FormData): Promise<{ code?: ErrorCode }> {
  const { db } = await requireAdmin("/admin");
  const parsed = restockSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { code: "RESTOCK_INVALID" };
  const { data, error } = await db.from("products").update({ stock: parsed.data.stock }).eq("id", parsed.data.id).select("id");
  if (error || !data.length) {
    console.error("restockProduct failed:", error?.code);
    return { code: "UNKNOWN" };
  }
  revalidatePath("/", "layout");
  refresh();
  return {};
}
