import { get } from '../lib/supabase';
import { BrandCarousel, Spotlight } from './HomeParts';
import ScrollScene from './ScrollScene';
import { Theme } from './xe/[id]/Parts';

export const metadata = { title: 'FLYCAR — Showroom siêu xe' };
const price = (v) => v >= 1e9 ? (v / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' tỷ ₫' : v.toLocaleString('vi-VN') + ' ₫';

export default async function Home() {
  const [brands, cars] = await Promise.all([get('brands'), get('cars')]);
  const featured = cars.filter((c) => c.featured);
  const picks = featured.length ? featured : cars.slice(0, 3);
  const image = (c) => c.photo_hero || `/assets/cars/${c.id}/360/05.webp`;
  const maxPower = Math.max(0, ...cars.map((c) => Number(String(c.specs.power).replace(/\D/g, '')) || 0));
  const stats = [[brands.length, 'Thương hiệu huyền thoại'], [cars.length, 'Mẫu xe tuyển chọn'], [360, 'Góc nhìn xoay trọn'], [maxPower, 'Mã lực mạnh nhất']];

  const star = cars.find((c) => c.id === 'ferrari-sf90') ?? picks[0];

  return (
    <>
      <Theme />
      <section className="hero">
        <div className="hero-media">
          <video autoPlay muted loop playsInline poster="/assets/img/hero-poster.jpg"><source src="/assets/video/hero.mp4" type="video/mp4" /></video>
          <div className="hero-scrim" />
        </div>
        <div className="container hero-inner">
          <span className="overline">Ferrari · Lamborghini · Porsche</span>
          <h1 className="display hero-title">Nơi tốc độ<br />trở thành <span className="accent">nghệ thuật</span></h1>
          <p className="lede">Bước vào không gian trưng bày siêu xe kỹ thuật số. Chiêm ngưỡng từng đường nét qua công nghệ xem 360°, khám phá thông số và đăng ký lái thử ngay hôm nay.</p>
          <div className="hero-cta">
            <a className="btn btn--solid" href="/xe">Khám phá bộ sưu tập</a>
            <a className="btn" href="/lien-he">Đăng ký lái thử</a>
          </div>
        </div>
        <a href="#brands" className="hero-scroll" aria-label="Cuộn xuống"><span>Cuộn để khám phá</span><i /></a>
      </section>

      <section className="section--tight stats-band">
        <div className="container">
          <div className="row g-4 text-center">
            {stats.map(([n, label]) => <div className="col-6 col-md-3 stat" key={label}><b>{n.toLocaleString('vi-VN')}</b><span>{label}</span></div>)}
          </div>
        </div>
      </section>

      {star && <ScrollScene id={star.id} name={star.name} specs={[[star.specs.power, 'Công suất'], [star.specs.accel, '0–100 km/h'], [star.specs.topSpeed, 'Tốc độ tối đa']]} />}

      <section className="section" id="brands">
        <BrandCarousel>
          {brands.map((b) => {
            const own = cars.filter((c) => c.brand_id === b.id);
            return (
              <a className="brand-card" data-brand={b.id} href={`/xe?brand=${b.id}`} key={b.id}>
                <div className="brand-card-bg" style={{ backgroundImage: own[0] ? `url(${image(own[0])})` : undefined }} />
                <div className="brand-card-top"><span className="pill"><span className="dot" />{b.country}</span><span className="brand-card-est">EST. {b.est}</span></div>
                <div className="brand-card-body"><h3>{b.name}</h3><p>{b.tagline}</p><span className="brand-card-cta">{own.length} mẫu xe →</span></div>
              </a>
            );
          })}
        </BrandCarousel>
      </section>

      <section className="section section--feature">
        <div className="container">
          <div className="section-head">
            <div className="left"><span className="overline">Tuyển chọn</span><h2 className="section-title">Dòng xe tiêu biểu</h2></div>
            <a className="link-arrow" href="/xe">Xem tất cả →</a>
          </div>
          <div className="row g-4">
            {picks.map((c) => (
              <div className="col-12 col-sm-6 col-lg-4" key={c.id}>
                <a className="car-card h-100" data-brand={c.brand_id} href={`/xe/${c.id}`}>
                  <div className="car-card-media"><img src={image(c)} alt={c.name} loading="lazy" /></div>
                  <div className="car-card-info">
                    <span className="car-card-brand">{brands.find((b) => b.id === c.brand_id)?.name}</span>
                    <h3>{c.name}</h3>
                    <div className="car-card-specs"><span><b>{c.specs.power}</b>Công suất</span><span><b>{c.specs.accel}</b>0–100 km/h</span><span><b>{c.specs.topSpeed}</b>Tốc độ tối đa</span></div>
                    <div className="car-card-foot"><span className="car-card-price">{price(c.price)}</span></div>
                  </div>
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {picks[0] && (
        <section className="section spotlight">
          <div className="container">
            <div className="row g-5 align-items-center">
              <div className="col-lg-6 spotlight-text">
                <span className="overline">Công nghệ trưng bày</span>
                <h2 className="section-title">Xoay 360°<br />chạm tới từng chi tiết</h2>
                <p className="lede">Mỗi mẫu xe được tái hiện qua chuỗi hình ảnh độ phân giải cao trên nền tối tinh khiết. Kéo để xoay, quan sát mọi góc cạnh như đang đứng ngay trong showroom.</p>
                <a className="btn btn--solid" href={`/xe/${picks[0].id}`}>Trải nghiệm ngay</a>
              </div>
              <div className="col-lg-6 spotlight-visual"><div className="spin-ring" /><Spotlight id={picks[0].id} /></div>
            </div>
          </div>
        </section>
      )}

      <section className="section cta-band">
        <div className="container cta-inner">
          <h2 className="section-title">Sẵn sàng cầm lái?</h2>
          <p className="lede">Đặt lịch lái thử và cảm nhận sức mạnh thật sự của những biểu tượng tốc độ.</p>
          <a className="btn btn--solid" href="/lien-he">Đăng ký lái thử ngay</a>
        </div>
      </section>
    </>
  );
}
