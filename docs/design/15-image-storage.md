# DailyBasket design 15: Product images

Covers PRD §10, §11 and F8. This SQL has been run locally and the seed script uploads to the bucket; the database tests cover upload and removal by role.

## 1. Bucket

| Setting | Value |
| --- | --- |
| Name | `product-images` |
| Read | Public |
| Write | Admins only |
| Types | JPEG, PNG, WebP |
| Size limit | 2 MB |
| Path | `products/{random id}.{ext}` |
| Stored in | `products.image` holds the path, not the full address |

```sql
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 2097152,
        array['image/jpeg', 'image/png', 'image/webp']);

-- Removing a file needs read access to its row as well as delete.
create policy product_images_read on storage.objects for select to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
create policy product_images_add on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());
create policy product_images_edit on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
create policy product_images_remove on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
```

## 2. Upload rules

- The server action checks the admin role, type and size before uploading.
- A new image gets a new path, so caches never show the old one. The old file is removed after the product saves.
- Server action request size in Next.js must be raised above its 1 MB default (to 3 MB).
- A product with no image shows a placeholder.
- Images are displayed with `next/image`, with the Supabase host allowed in the configuration.

## 3. Image sources

Use only images with a licence that allows this use: your own photos, or photos from Unsplash or Pexels (check each licence). Avoid brand logos and packaging. Record every file, its source and its licence in `docs/image-credits.md`.
