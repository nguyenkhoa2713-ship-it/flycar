export const cleanPhone = (v) => v.replace(/[\s().-]/g, '');
export const RULES = {
  name: (v) => v.trim().length >= 2 ? '' : 'Vui lòng nhập họ tên (tối thiểu 2 ký tự).',
  phone: (v) => /^(0|\+84)\d{9}$/.test(cleanPhone(v.trim())) ? '' : 'Số điện thoại không hợp lệ.',
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Email không hợp lệ.',
  date: (v, min) => !v || v >= min ? '' : 'Ngày không được ở trong quá khứ.',
};
