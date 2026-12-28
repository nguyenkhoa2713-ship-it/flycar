export const power = (c) => Number(String(c.specs?.power ?? '').replace(/\D/g, '')) || 0;
export const price = (v) => v >= 1e9
  ? (v / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' tỷ ₫'
  : v.toLocaleString('vi-VN') + ' ₫';
export const SORTS = {
  featured: (a, b) => Number(b.featured) - Number(a.featured),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  power: (a, b) => power(b) - power(a),
};
// Mỗi dòng "Tên màu #rrggbb"
export function parseColors(text) {
  return text.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = l.match(/^(.+?)\s+(#[0-9a-f]{6})$/i);
    if (!m) throw new Error(`Dòng màu sai: "${l}" (đúng: Đỏ #da291c)`);
    return { name: m[1], hex: m[2] };
  });
}
