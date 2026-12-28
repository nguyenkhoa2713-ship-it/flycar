// Chỉ dùng phía server: đọc bảng công khai từ Supabase
export async function get(table) {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/${table}?select=*&order=sort_order,id`,
    { headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_KEY }, cache: 'no-store' }
  );
  if (!res.ok) throw new Error(`${table}: ${res.status}`);
  return res.json();
}
