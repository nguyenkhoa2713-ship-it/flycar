import { notFound } from 'next/navigation';
import { get } from '../../../lib/supabase';
import { Viewer, Colors, Gallery, Theme } from './Parts';
import './detail.css';

const price = (v) => v >= 1e9 ? (v / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' tỷ ₫' : v.toLocaleString('vi-VN') + ' ₫';
const SPECS = [['engine', 'Động cơ'], ['power', 'Công suất tối đa'], ['torque', 'Mô-men xoắn'], ['accel', 'Tăng tốc 0–100 km/h'],
  ['topSpeed', 'Tốc độ tối đa'], ['transmission', 'Hộp số'], ['drivetrain', 'Dẫn động'], ['seats', 'Số chỗ']];

async function load(id) {
  const [brands, cars] = await Promise.all([get('brands'), get('cars')]);
  const car = cars.find((c) => c.id === id);
  if (!car) notFound();
  const brandName = (b) => brands.find((x) => x.id === b)?.name ?? '';
  return { car, cars, brandName };
}

export async function generateMetadata({ params }) {
  const { car, brandName } = await load((await params).id);
  return { title: `${car.name} — ${brandName(car.brand_id)} | FLYCAR` };
}

export default async function Page({ params }) {
  const { car, cars, brandName } = await load((await params).id);
  const hero = car.photo_hero || `/assets/cars/${car.id}/360/05.webp`;
  const images = car.gallery?.length ? car.gallery : [hero];
  const related = cars.filter((c) => c.id !== car.id)
    .sort((a, b) => Number(b.brand_id === car.brand_id) - Number(a.brand_id === car.brand_id)).slice(0, 3);

  return (
    <div data-brand={car.brand_id}>
      <Theme brand={car.brand_id} />
      <div className="scroll-progress" />
      <section className="d-hero">
        <div className="d-hero-bg" style={{ backgroundImage: `url(${hero})` }} />
        <div className="d-hero-scrim" />
        <div className="container d-hero-inner">
          <a className="d-back" href="/xe">← Bộ sưu tập</a>
          <span className="overline">{brandName(car.brand_id)} · {car.group_name}</span>
          <h1 className="display d-hero-title">{car.name}</h1>
          <p className="d-hero-tagline">{car.tagline}</p>
          <div className="d-hero-stats">
            {[['power', 'Công suất'], ['accel', '0–100 km/h'], ['topSpeed', 'Tốc độ tối đa']].map(([k, l]) => (
              <div className="d-stat" key={k}><b>{car.specs[k] || '—'}</b><span>{l}</span></div>
            ))}
          </div>
        </div>
        <a href="#dStatement" className="d-scroll" aria-label="Cuộn xuống"><i></i></a>
      </section>

      <section className="d-statement" id="dStatement"><div className="container"><p className="d-statement-text">{car.intro || car.tagline}</p></div></section>

      {(car.sections ?? []).map((s, i) => (
        <section key={s.title} className={'d-block ' + (i % 2 ? 'media-left' : 'media-right')}>
          <div className="container d-block-inner">
            <div className="d-block-media"><img src={images[(i + 1) % images.length]} alt={`${car.name} — ${s.title}`} loading="lazy" /></div>
            <div className="d-block-text"><span className="overline">{s.tag}</span><h2>{s.title}</h2><p>{s.text}</p></div>
          </div>
        </section>
      ))}

      <section className="section d-specs">
        <div className="container">
          <div className="section-head"><div className="left"><span className="overline">Thông số kỹ thuật</span><h2 className="section-title">Sức mạnh trên giấy tờ</h2></div></div>
          <div className="spec-grid">
            {SPECS.filter(([k]) => car.specs[k]).map(([k, l]) => <div className="spec-item" key={k}><span className="spec-k">{l}</span><span className="spec-v">{car.specs[k]}</span></div>)}
          </div>
        </div>
      </section>

      <section className="section d-360">
        <div className="container">
          <div className="section-head center"><div className="left"><span className="overline">Trải nghiệm 360°</span><h2 className="section-title">Chiêm ngưỡng mọi góc cạnh</h2><p className="lede">Kéo ngang để xoay chiếc xe quanh trục.</p></div></div>
          <div className="d-360-wrap"><Viewer id={car.id} fallback={hero} name={car.name} /></div>
        </div>
      </section>

      {car.colors?.length > 0 && <Colors id={car.id} colors={car.colors} />}
      <Gallery images={images} name={car.name} />

      <section className="section d-cta">
        <div className="container d-cta-inner">
          <span className="overline">Sẵn sàng trải nghiệm thực tế?</span>
          <h2 className="section-title">Đăng ký lái thử ngay</h2>
          <p className="lede">Để lại thông tin, đội ngũ FLYCAR sẽ liên hệ sắp xếp buổi lái thử riêng tư.</p>
          <a className="btn btn--solid" href={`/lien-he?id=${car.id}`}>Đăng ký lái thử</a>
        </div>
      </section>

      <section className="section section--tight d-related">
        <div className="container">
          <div className="section-head"><div className="left"><span className="overline">Có thể bạn thích</span><h2 className="section-title">Khám phá thêm</h2></div></div>
          <div className="row g-4">
            {related.map((c) => (
              <div className="col-12 col-sm-6 col-lg-4" key={c.id}>
                <a className="car-card h-100" data-brand={c.brand_id} href={`/xe/${c.id}`}>
                  <div className="car-card-media"><img src={c.photo_hero || `/assets/cars/${c.id}/360/05.webp`} alt={c.name} loading="lazy" /></div>
                  <div className="car-card-info"><span className="car-card-brand">{brandName(c.brand_id)}</span><h3>{c.name}</h3>
                    <div className="car-card-foot"><span className="car-card-price">{price(c.price)}</span></div></div>
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
