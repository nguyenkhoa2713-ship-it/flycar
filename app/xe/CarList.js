'use client';
import { useEffect, useState } from 'react';
import { IC } from '../icons';

const Svg = ({ html }) => <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: html }} />;

const power = (c) => Number(String(c.specs.power).replace(/\D/g, '')) || 0;
const price = (v) => v >= 1e9
  ? (v / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' tỷ ₫'
  : v.toLocaleString('vi-VN') + ' ₫';
const SORTS = {
  featured: (a, b) => Number(b.featured) - Number(a.featured),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  power: (a, b) => power(b) - power(a),
};

function Chips({ label, items, value, onChange }) {
  return (
    <div className="filter-group">
      <span className="filter-label">{label}</span>
      <div className="chips">
        {[['all', 'Tất cả'], ...items].map(([id, name]) => (
          <button key={id} className={'chip' + (value === id ? ' active' : '')} onClick={() => onChange(id)}>{name}</button>
        ))}
      </div>
    </div>
  );
}

export default function CarList({ brands, cars, initialBrand, initialQuery }) {
  const [brand, setBrand] = useState(initialBrand);
  const [body, setBody] = useState('all');
  const [q, setQ] = useState(initialQuery);
  const [sort, setSort] = useState('featured');
  const brandName = (id) => brands.find((b) => b.id === id)?.name ?? '';

  useEffect(() => {
    const p = new URLSearchParams();
    if (brand !== 'all') p.set('brand', brand);
    if (q) p.set('q', q);
    window.history.replaceState(null, '', p.size ? `/xe?${p}` : '/xe');
  }, [brand, q]);

  const list = cars
    .filter((c) => (brand === 'all' || c.brand_id === brand) && (body === 'all' || c.body === body))
    .filter((c) => [c.name, brandName(c.brand_id), c.group_name, c.body, c.tagline]
      .join(' ').toLowerCase().includes(q.trim().toLowerCase()))
    .sort(SORTS[sort]);

  const clear = () => { setBrand('all'); setBody('all'); setQ(''); setSort('featured'); };

  return (
    <>
      <div className="filter-bar">
        <div className="container filter-inner">
          <Chips label="Hãng" value={brand} onChange={setBrand} items={brands.map((b) => [b.id, b.name])} />
          <Chips label="Kiểu dáng" value={body} onChange={setBody} items={[...new Set(cars.map((c) => c.body))].map((b) => [b, b])} />
          <div className="filter-right">
            <div className="filter-search">
              <Svg html={IC.search} />
              <input type="search" placeholder="Tìm xe..." aria-label="Tìm xe" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div className="filter-sort">
              <select aria-label="Sắp xếp" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="featured">Nổi bật</option>
                <option value="price-asc">Giá: thấp → cao</option>
                <option value="price-desc">Giá: cao → thấp</option>
                <option value="power">Mạnh nhất</option>
              </select>
            </div>
          </div>
        </div>
      </div>
      <section className="section section--tight">
        <div className="container">
          <p className="result-count">{list.length} xe{brand !== 'all' && ` · ${brandName(brand)}`}</p>
          <div className="row g-4">
            {list.map((c) => (
              <div key={c.id} className="col-12 col-sm-6 col-lg-4">
                <a className="car-card h-100" data-brand={c.brand_id} href={`/xe/${c.id}`}>
                  <div className="car-card-media">
                    <span className="car-card-badge">{c.body}</span>
                    {/* Ảnh ngoài; nếu xe không có ảnh thì lấy khung 360° */}
                    <img src={c.photo_hero || `/assets/cars/${c.id}/360/05.webp`} alt={c.name} loading="lazy" />
                  </div>
                  <div className="car-card-info">
                    <span className="car-card-brand">{brandName(c.brand_id)}</span>
                    <h3>{c.name}</h3>
                    <div className="car-card-specs">
                      <span><b>{c.specs.power}</b>Công suất</span>
                      <span><b>{c.specs.accel}</b>0–100 km/h</span>
                      <span><b>{c.specs.topSpeed}</b>Tốc độ tối đa</span>
                    </div>
                    <div className="car-card-foot"><span className="car-card-price">{price(c.price)}</span></div>
                  </div>
                </a>
              </div>
            ))}
          </div>
          {!list.length && (
            <div className="no-result">
              <h3>Không tìm thấy xe phù hợp</h3>
              <button className="btn btn--ghost" onClick={clear}>Xoá bộ lọc</button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
