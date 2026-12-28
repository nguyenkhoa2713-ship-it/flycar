'use client';
import { useEffect, useState } from 'react';

// Quyền thật được kiểm tra ở database (supabase/admin.sql của dự án cũ)
const KEY = 'flycar_admin_token';
const STATUS = { new: 'Mới', confirmed: 'Đã xác nhận', done: 'Đã lái thử', cancelled: 'Đã hủy' };

async function api(path, method = 'GET', body) {
  const token = sessionStorage.getItem(KEY);
  const res = await fetch(process.env.NEXT_PUBLIC_SUPABASE_URL + path, {
    method, body: body && JSON.stringify(body),
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_KEY, 'Content-Type': 'application/json', Prefer: 'return=representation', ...(token && { Authorization: `Bearer ${token}` }) },
  });
  const text = await res.text();
  if (res.status === 401 && token) { sessionStorage.removeItem(KEY); throw new Error('expired'); }
  if (!res.ok) throw new Error(`${res.status} ${text}`);
  return text ? JSON.parse(text) : null;
}

export default function Admin() {
  const [logged, setLogged] = useState(false);
  const [msg, setMsg] = useState('');
  const [view, setView] = useState('drives');
  const [filter, setFilter] = useState('');
  const [rows, setRows] = useState([]);

  function fail(e) {
    console.error(e);
    if (e.message === 'expired') { setLogged(false); setRows([]); setMsg('Phiên đăng nhập đã hết hạn, hãy đăng nhập lại.'); }
    else setMsg(/invalid_credentials|Invalid login/.test(e.message) ? 'Sai email hoặc mật khẩu.' : e.message);
  }

  async function enter() {
    if ((await api('/rest/v1/rpc/is_admin', 'POST', {})) !== true) {
      sessionStorage.removeItem(KEY);
      throw new Error('Tài khoản này không có quyền quản trị.');
    }
    setMsg(''); setLogged(true);
  }

  useEffect(() => { document.title = 'Quản trị — FLYCAR'; if (sessionStorage.getItem(KEY)) enter().catch(fail); }, []);

  useEffect(() => {
    if (!logged) return;
    let stale = false;
    setRows([]);
    api(view === 'drives'
      ? `/rest/v1/test_drives?select=*&order=created_at.desc&limit=200${filter && `&status=eq.${filter}`}`
      : '/rest/v1/cars?select=id,name,price,tagline,featured&order=sort_order,id')
      .then((data) => { if (!stale) setRows(data); }).catch(fail);
    return () => { stale = true; };
  }, [logged, view, filter]);

  async function login(e) {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      sessionStorage.removeItem(KEY);
      const s = await api('/auth/v1/token?grant_type=password', 'POST', { email: form.email.value.trim(), password: form.password.value });
      sessionStorage.setItem(KEY, s.access_token);
      await enter();
    } catch (err) { fail(err); }
  }

  function logout() {
    api('/auth/v1/logout', 'POST').catch(console.warn);
    sessionStorage.removeItem(KEY);
    setLogged(false); setRows([]); setMsg('');
  }

  // Trả về true khi database thật sự đã sửa
  async function save(table, id, data) {
    setMsg('');
    try {
      const out = await api(`/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`, 'PATCH', data);
      if (!out.length) throw new Error('Không lưu được: không có quyền hoặc dòng không còn.');
      setRows((list) => list.map((r) => (r.id === id ? { ...r, ...data } : r)));
      setMsg('Đã lưu.');
      return true;
    } catch (e) { fail(e); return false; }
  }

  return (
    <div className="container py-5" style={{ marginTop: 80 }}>
      <h1 className="h3 mb-4">Quản trị</h1>
      {msg && <p className="alert alert-info" role="status">{msg}</p>}
      {!logged ? (
        <form style={{ maxWidth: 360 }} onSubmit={login}>
          <input className="form-control mb-3" name="email" type="email" placeholder="Email" aria-label="Email" autoComplete="username" required />
          <input className="form-control mb-3" name="password" type="password" placeholder="Mật khẩu" aria-label="Mật khẩu" autoComplete="current-password" required />
          <button className="btn btn-light w-100">Đăng nhập</button>
        </form>
      ) : (
        <>
          <div className="d-flex flex-wrap gap-2 mb-3">
            {[['drives', 'Lịch lái thử'], ['cars', 'Xe']].map(([v, label]) => (
              <button key={v} className={'btn ' + (view === v ? 'btn-light' : 'btn-outline-light')} onClick={() => { if (v !== view) { setRows([]); setView(v); setMsg(''); } }}>{label}</button>
            ))}
            {view === 'drives' && (
              <select className="form-select w-auto" aria-label="Lọc trạng thái" value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="">Tất cả trạng thái</option>
                {Object.entries(STATUS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            )}
            <button className="btn btn-outline-secondary ms-auto" onClick={logout}>Đăng xuất</button>
          </div>
          <div className="table-responsive">
            <table className="table table-striped align-middle">
              <thead><tr>{(view === 'drives' ? ['Gửi lúc', 'Họ tên', 'Điện thoại', 'Email', 'Xe', 'Ngày hẹn', 'Lời nhắn', 'Trạng thái'] : ['Mã', 'Tên xe', 'Giá (đồng)', 'Khẩu hiệu', 'Nổi bật', '']).map((h) => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {view === 'drives'
                  ? rows.filter((r) => r.full_name !== undefined && (!filter || r.status === filter)).map((d) => (
                    <tr key={d.id}>
                      <td>{new Date(d.created_at).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}</td>
                      <td>{d.full_name}</td><td>{d.phone}</td><td>{d.email}</td><td>{d.car_id}</td><td>{d.preferred_date}</td><td>{d.message}</td>
                      <td><select className="form-select w-auto" value={d.status} onChange={(e) => save('test_drives', d.id, { status: e.target.value })}>
                        {Object.entries(STATUS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                      </select></td>
                    </tr>
                  ))
                  : rows.filter((r) => r.price !== undefined).map((c) => <CarRow key={c.id} car={c} save={save} warn={setMsg} />)}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function CarRow({ car, save, warn }) {
  const [v, setV] = useState({ name: car.name, price: String(car.price), tagline: car.tagline ?? '', featured: car.featured });
  const set = (k) => (e) => setV({ ...v, [k]: k === 'featured' ? e.target.checked : e.target.value });
  function submit() {
    const price = Number(v.price);
    if (!v.name.trim() || v.price === '' || !Number.isInteger(price) || price < 0) return warn('Tên không được trống, giá phải là số nguyên không âm.');
    save('cars', car.id, { name: v.name.trim(), price, tagline: v.tagline.trim(), featured: v.featured });
  }
  return (
    <tr>
      <td>{car.id}</td>
      <td><input className="form-control" aria-label="Tên xe" value={v.name} onChange={set('name')} /></td>
      <td><input className="form-control" aria-label="Giá" type="number" value={v.price} onChange={set('price')} /></td>
      <td><input className="form-control" aria-label="Khẩu hiệu" value={v.tagline} onChange={set('tagline')} /></td>
      <td><input className="form-check-input" aria-label="Nổi bật" type="checkbox" checked={v.featured} onChange={set('featured')} /></td>
      <td><button className="btn btn-light" onClick={submit}>Lưu</button></td>
    </tr>
  );
}
