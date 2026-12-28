-- Chạy 1 lần trong SQL Editor, sau schema.sql và cars.sql

create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

-- Người đang đăng nhập có phải admin không
create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Lịch lái thử: admin được xem, và chỉ được sửa cột status
grant select, update (status) on public.test_drives to authenticated;
create policy "admin xem dang ky" on public.test_drives
  for select to authenticated using (public.is_admin());
create policy "admin doi trang thai" on public.test_drives
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Xe: admin được sửa vài cột
grant update (name, price, tagline, featured) on public.cars to authenticated;
create policy "admin sua xe" on public.cars
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
