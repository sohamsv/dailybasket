"use client";

import Image from "next/image";
import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { saveProduct } from "@/actions/products";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MESSAGES, type FormState } from "@/lib/errors";
import { imageUrl } from "@/lib/images";
import { IMAGE_MAX_BYTES, IMAGE_MESSAGE, IMAGE_TYPES } from "@/lib/validation";

type Product = {
  id: number;
  name: string;
  category_id: number;
  unit: string;
  price: number;
  stock: number;
  active: boolean;
  image: string | null;
};

export function ProductForm({ product, categories }: { product?: Product; categories: { id: number; name: string }[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProduct, {});
  const [tooLarge, setTooLarge] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const errors: Record<string, string> = { ...state.fieldErrors, ...(tooLarge && { image: IMAGE_MESSAGE }) };

  useEffect(() => {
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]')?.focus();
  }, [state]);

  const field = (name: string) => ({
    id: name,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });
  const error = (name: string) =>
    errors[name] && (
      <p id={`${name}-error`} className="text-sm text-destructive">
        {errors[name]}
      </p>
    );
  const group = "flex flex-col gap-1.5";

  return (
    <form
      ref={form}
      action={action}
      noValidate
      className="flex w-full max-w-[640px] flex-col gap-4"
      // Submitting this way keeps what was typed when the save fails.
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        // Checked here too: a very large file would be refused before the server could explain why.
        const file = data.get("image") as File;
        const large = file.size > IMAGE_MAX_BYTES;
        setTooLarge(large);
        if (!large) startTransition(() => action(data));
      }}
    >
      {state.code && (
        <Alert variant="destructive" tabIndex={-1}>
          <AlertDescription>{MESSAGES[state.code]}</AlertDescription>
        </Alert>
      )}
      {product && <input type="hidden" name="id" value={product.id} />}
      <div className={group}>
        <Label htmlFor="image">Product image</Label>
        {product?.image && <Image src={imageUrl(product.image)} alt="Current image" width={96} height={96} className="rounded-md" />}
        <Input {...field("image")} type="file" accept={Object.keys(IMAGE_TYPES).join(",")} />
        <p className="text-sm text-muted-foreground">{IMAGE_MESSAGE}</p>
        {error("image")}
      </div>
      <div className={group}>
        <Label htmlFor="name">Name</Label>
        <Input {...field("name")} defaultValue={product?.name} />
        {error("name")}
      </div>
      <div className={group}>
        <Label htmlFor="category_id">Category</Label>
        <select {...field("category_id")} defaultValue={product?.category_id ?? ""} className="h-11 rounded-lg border border-input bg-background px-2.5">
          <option value="" disabled>
            Select
          </option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        {error("category_id")}
      </div>
      <div className={group}>
        <Label htmlFor="unit">Unit (e.g. 1 kg)</Label>
        <Input {...field("unit")} defaultValue={product?.unit} />
        {error("unit")}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className={group}>
          <Label htmlFor="price">Price (Rs)</Label>
          <Input {...field("price")} type="number" min={0} step="0.01" defaultValue={product?.price} />
          {error("price")}
        </div>
        <div className={group}>
          <Label htmlFor="stock">Stock</Label>
          <Input {...field("stock")} type="number" min={0} step="1" defaultValue={product?.stock} />
          {error("stock")}
        </div>
      </div>
      <label className="flex min-h-11 items-center gap-2">
        <input type="checkbox" name="active" defaultChecked={product?.active ?? true} className="size-5 accent-primary" />
        Active (visible in store)
      </label>
      <div className="flex justify-between">
        <Button asChild variant="outline">
          <Link href="/admin/products">Cancel</Link>
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Save"}
        </Button>
      </div>
    </form>
  );
}
