-- Removing a file needs read access to its row as well as delete. Source: docs/design/15-image-storage.md
create policy product_images_read on storage.objects for select to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
