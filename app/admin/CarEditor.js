'use client';
import { useState } from 'react';
import { parseColors } from '../../lib/cars.mjs';

const SPECS = [['engine', 'Động cơ'], ['power', 'Công suất'], ['torque', 'Mô-men xoắn'], ['accel', '0–100 km/h'], ['topSpeed', 'Tốc độ tối đa'], ['transmission', 'Hộp số'], ['drivetrain', 'Dẫn động'], ['seats', 'Số chỗ']];
const URL_BASE = process.env.NEXT_PUBLIC_SUPABASE_URL;

async function upload(id, file) {
  const path = `${id}/${crypto.randomUUID()}.${file.name.split('.').pop().toLowerCase()}`;
  const res = await fetch(`${URL_BASE}/storage/v1/object/car-images/${path}`, {
    method: 'POST', body: file,
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_KEY, Authorization: `Bearer ${sessionStorage.getItem('flycar_admin_token')}`, 'Content-Type': file.type },
  });
  if (!res.ok) throw new Error(`Tải ảnh lỗi: ${res.status} ${await res.text()}`);
  return `${URL_BASE}/storage/v1/object/public/car-images/${path}`;
}

export default function CarEditor({ car, brands, onSave, onClose }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k) => String(f.get(k) ?? '').trim();
    setError(''); setBusy(true);
    try {
      const id = car?.id ?? get('id');
      const data = {
        brand_id: get('brand_id'), name: get('name'), price: Number(get('price')), group_name: get('group_name'), body: get('body'),
        tagline: get('tagline'), intro: get('intro'), featured: f.has('featured'), colors: parseColors(get('colors')),
        specs: { ...car?.specs, ...Object.fromEntries(SPECS.map(([k]) => [k, get(k)])) },
      };
      if (!data.name || !data.body || !Number.isInteger(data.price) || data.price < 0) throw new Error('Cần tên, kiểu dáng và giá là số nguyên không âm.');
      const hero = f.get('hero');
      const gallery = f.getAll('gallery').filter((x) => x.size);
      if (hero.size) data.photo_hero = await upload(id, hero);
      if (gallery.length) data.gallery = await Promise.all(gallery.map((x) => upload(id, x)));
      await onSave(car ? data : { id, ...data });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  const input = (name, label, props) => (
    <label className="col-md-6">{label}<input className="form-control" name={name} {...props} /></label>
  );

  return (
    <form className="row g-3 mb-4" onSubmit={submit}>
      <h2 className="h5">{car ? `Sửa ${car.name}` : 'Thêm xe'}</h2>
      {!car && input('id', 'Mã xe (vd: ferrari-f8)', { required: true, pattern: '[a-z0-9\\-]{1,50}' })}
      <label className="col-md-6">Hãng<select className="form-select" name="brand_id" defaultValue={car?.brand_id}>{brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
      {input('name', 'Tên xe', { required: true, defaultValue: car?.name })}
      {input('price', 'Giá (đồng)', { type: 'number', min: 0, required: true, defaultValue: car?.price })}
      {input('group_name', 'Nhóm', { defaultValue: car?.group_name ?? '' })}
      {input('body', 'Kiểu dáng', { required: true, defaultValue: car?.body ?? '' })}
      {input('tagline', 'Khẩu hiệu', { defaultValue: car?.tagline ?? '' })}
      {SPECS.map(([k, l]) => <span className="contents" key={k} style={{ display: 'contents' }}>{input(k, l, { defaultValue: car?.specs?.[k] ?? '' })}</span>)}
      <label className="col-12">Giới thiệu<textarea className="form-control" name="intro" defaultValue={car?.intro ?? ''} /></label>
      <label className="col-12">Màu (mỗi dòng: Tên #rrggbb)<textarea className="form-control" name="colors" rows={4} defaultValue={(car?.colors ?? []).map((c) => `${c.name} ${c.hex}`).join('\n')} /></label>
      {input('hero', 'Ảnh chính (để trống nếu giữ ảnh cũ)', { type: 'file', accept: 'image/jpeg,image/png,image/webp' })}
      {input('gallery', 'Thư viện ảnh (thay toàn bộ ảnh cũ)', { type: 'file', multiple: true, accept: 'image/jpeg,image/png,image/webp' })}
      <label className="col-12"><input className="form-check-input me-2" type="checkbox" name="featured" defaultChecked={car?.featured} />Nổi bật</label>
      {error && <p className="alert alert-danger" role="alert">{error}</p>}
      <div className="col-12 d-flex gap-2"><button className="btn btn-light" disabled={busy}>Lưu xe</button><button type="button" className="btn btn-outline-secondary" onClick={onClose}>Đóng</button></div>
    </form>
  );
}
