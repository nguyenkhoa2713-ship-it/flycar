-- Chạy 1 lần: kho ảnh công khai, chỉ admin được tải lên
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('car-images', 'car-images', true, 5242880, array['image/jpeg','image/png','image/webp']);
create policy "admin tai anh xe" on storage.objects for insert to authenticated
  with check (bucket_id = 'car-images' and public.is_admin());
