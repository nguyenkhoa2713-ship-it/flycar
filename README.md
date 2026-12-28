# FLYCAR — Showroom siêu xe

Đồ án học tập: xem xe Ferrari, Lamborghini, Porsche (ảnh 360°), đăng ký lái thử và quản trị lịch hẹn.

**Công nghệ:** Next.js 16 (App Router), React 19, Bootstrap 5, Supabase (Postgres + Auth). Chạy trên máy cá nhân.

## Cài đặt

Cần Node.js 20.9 trở lên.

1. Tạo file `.env.local` (không đưa lên Git):

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
   NEXT_PUBLIC_SUPABASE_KEY=<publishable key>
   ```

   Không dùng khóa `secret` / `service_role` ở đây.

2. Ảnh và video nằm trong `public/assets/` (`cars`, `img`, `video`).
3. Chạy:

   ```bash
   npm install
   npm run dev
   ```

   Mở http://localhost:3000.

## Dựng database (chỉ khi tạo project Supabase mới)

Các file SQL nằm trong `supabase/`. Chạy lần lượt trong **SQL Editor**:

1. `schema.sql` — bảng đăng ký lái thử.
2. `cars.sql` — bảng hãng và xe, kèm dữ liệu.
3. `admin.sql` — quyền quản trị.

Sau đó tạo tài khoản ở **Authentication → Users**, cấp quyền admin, và tắt tự đăng ký tài khoản:

```sql
insert into public.admins
select id from auth.users where email = 'email-cua-ban@example.com';
```

## Trang

| Đường dẫn | Nội dung |
|---|---|
| `/` | Trang chủ |
| `/xe` | Danh sách, lọc, tìm kiếm, sắp xếp |
| `/xe/[id]` | Chi tiết, xem 360°, đổi màu |
| `/lien-he` | Đăng ký lái thử |
| `/admin` | Xử lý lịch hẹn, sửa tên, giá, khẩu hiệu, xe nổi bật |

## Cấu trúc

```
app/            các trang; Chrome.js (header, footer), Effects.js (hiệu ứng)
lib/supabase.js đọc dữ liệu phía server
lib/spin360.js  bộ xem 360°
public/assets/  ảnh, video
```

## Bảo mật

Quyền được kiểm tra ở database bằng Row Level Security:

- Khách được đọc xe và hãng, được gửi đăng ký, không đọc được đăng ký.
- Admin được xem đăng ký, đổi trạng thái và sửa một số cột của xe.

## Hạn chế

- Chưa thêm, xóa xe hoặc sửa màu, ảnh trong trang admin.
- Admin chỉ hiện 200 đăng ký mới nhất; phiên đăng nhập hết hạn thì đăng nhập lại.
- Chưa có kiểm thử tự động.

Đồ án phi thương mại. Tên hãng, logo và hình ảnh thuộc về chủ sở hữu tương ứng.
