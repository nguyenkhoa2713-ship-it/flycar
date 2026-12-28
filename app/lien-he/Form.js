'use client';
import { useEffect, useState } from 'react';

const cleanPhone = (v) => v.replace(/[\s().-]/g, '');
const RULES = {
  name: (v) => v.trim().length >= 2 ? '' : 'Vui lòng nhập họ tên (tối thiểu 2 ký tự).',
  phone: (v) => /^(0|\+84)\d{9}$/.test(cleanPhone(v.trim())) ? '' : 'Số điện thoại không hợp lệ.',
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Email không hợp lệ.',
  date: (v, min) => !v || v >= min ? '' : 'Ngày không được ở trong quá khứ.',
};

export default function Form({ brands, cars, carId }) {
  const car = cars.find((c) => c.id === carId);
  const fullName = (c) => `${brands.find((b) => b.id === c.brand_id)?.name ?? ''} ${c.name}`;
  const [v, setV] = useState({
    name: '', phone: '', email: '', date: '', car: car?.id ?? '',
    message: car ? `Tôi muốn đăng ký lái thử mẫu ${fullName(car)}. Vui lòng liên hệ sắp xếp lịch.` : '',
  });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('idle'); // idle | sending | failed | done
  const [min, setMin] = useState('');

  // Lấy "hôm nay" theo máy của khách, không theo máy chủ
  useEffect(() => { setMin(new Date().toLocaleDateString('en-CA')); }, []);

  const check = (k, value = v[k]) => RULES[k](value, min);
  const change = (k) => (e) => {
    setV({ ...v, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: check(k, e.target.value) });
  };

  async function submit(e) {
    e.preventDefault();
    if (state === 'sending') return;
    const found = Object.fromEntries(Object.keys(RULES).map((k) => [k, check(k)]));
    setErrors(found);
    const bad = Object.keys(found).find((k) => found[k]);
    if (bad) { e.currentTarget.elements[bad].focus(); return; }
    setState('sending');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/test_drives`, {
        method: 'POST',
        headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({
          full_name: v.name.trim(), phone: cleanPhone(v.phone.trim()), email: v.email.trim(),
          preferred_date: v.date || null, car_id: v.car || null, message: v.message.trim() || null,
        }),
      });
      if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
      setState('done');
    } catch (err) {
      console.error(err);
      setState('failed');
    }
  }

  if (state === 'done') {
    const chosen = cars.find((c) => c.id === v.car);
    return (
      <div className="c-success" role="alert">
        <h2>Đã gửi đăng ký!</h2>
        <p>Cảm ơn {v.name.trim()}! Đăng ký lái thử{chosen ? ` cho mẫu ${fullName(chosen)}` : ''} đã được ghi nhận. Đội ngũ FLYCAR sẽ liên hệ trong vòng 24 giờ.</p>
        <a href="/xe" className="btn btn--ghost">Tiếp tục khám phá xe</a>
      </div>
    );
  }

  const field = (k, label, props) => (
    <div className={'col-sm-6 field' + (errors[k] ? ' invalid' : '')}>
      <label className="form-label" htmlFor={k}>{label}</label>
      <input className="form-control" id={k} name={k} value={v[k]} onChange={change(k)}
        onBlur={() => setErrors({ ...errors, [k]: check(k) })} {...props} />
      <span className="err">{errors[k]}</span>
    </div>
  );

  return (
    <form className="c-form" noValidate onSubmit={submit}>
      <div className="row g-3">
        {field('name', 'Họ và tên *', { placeholder: 'Nguyễn Văn A', maxLength: 100 })}
        {field('phone', 'Số điện thoại *', { type: 'tel', placeholder: '09xx xxx xxx' })}
      </div>
      <div className="row g-3">
        {field('email', 'Email *', { type: 'email', placeholder: 'email@example.com' })}
        {field('date', 'Ngày mong muốn', { type: 'date', min })}
      </div>
      <div className="field">
        <label className="form-label" htmlFor="car">Mẫu xe quan tâm</label>
        <select className="form-select" id="car" value={v.car} onChange={change('car')}>
          <option value="">— Chọn mẫu xe —</option>
          {brands.map((b) => (
            <optgroup key={b.id} label={b.name}>
              {cars.filter((c) => c.brand_id === b.id).map((c) => <option key={c.id} value={c.id}>{fullName(c)}</option>)}
            </optgroup>
          ))}
        </select>
      </div>
      <div className="field">
        <label className="form-label" htmlFor="message">Lời nhắn</label>
        <textarea className="form-control" id="message" rows={4} maxLength={1000} value={v.message} onChange={change('message')} placeholder="Thời gian thuận tiện, yêu cầu đặc biệt..." />
      </div>
      {state === 'failed' && <p className="alert alert-danger" role="alert">Chưa gửi được đăng ký. Vui lòng thử lại hoặc gọi hotline.</p>}
      <button type="submit" className="btn btn--solid btn--block" disabled={state === 'sending'}>Gửi đăng ký</button>
      <p className="c-note alert alert-secondary">Bằng việc gửi đăng ký, bạn đồng ý để FLYCAR liên hệ tư vấn. Đây là website học tập, thông tin bạn gửi sẽ được lưu lại.</p>
    </form>
  );
}
