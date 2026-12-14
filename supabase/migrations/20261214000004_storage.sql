-- Product image bucket. Source: docs/design/15-image-storage.md

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 2097152,
        array['image/jpeg', 'image/png', 'image/webp']);

create policy product_images_add on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());
create policy product_images_edit on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
create policy product_images_remove on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
