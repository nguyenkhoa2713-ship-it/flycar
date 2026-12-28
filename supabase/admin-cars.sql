-- Chạy 1 lần sau admin.sql: admin được thêm, sửa, xóa xe
grant insert, update, delete on public.cars to authenticated;
create policy "admin them xe" on public.cars for insert to authenticated with check (public.is_admin());
create policy "admin xoa xe" on public.cars for delete to authenticated using (public.is_admin());
