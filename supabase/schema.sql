create table public.test_drives (
  id             bigint generated always as identity primary key,
  created_at     timestamptz not null default now(),
  full_name      text not null check (char_length(full_name) between 2 and 100),
  phone          text not null check (phone ~ '^(0|\+84)[0-9]{9}$'),
  email          text not null check (char_length(email) <= 254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  preferred_date date,
  car_id         text check (char_length(car_id) <= 50),
  message        text check (char_length(message) <= 1000),
  status         text not null default 'new'
                 check (status in ('new','confirmed','done','cancelled'))
);

alter table public.test_drives enable row level security;

-- Khách chỉ được GỬI, không đọc/sửa/xóa, và không tự đặt status
revoke all on public.test_drives from anon, authenticated;
grant insert (full_name, phone, email, preferred_date, car_id, message)
  on public.test_drives to anon;

create policy "khach gui dang ky" on public.test_drives
  for insert to anon
  with check (
    preferred_date is null
    or preferred_date >= (now() at time zone 'Asia/Ho_Chi_Minh')::date
  );
