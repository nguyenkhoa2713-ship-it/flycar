'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { IC, SOC } from './icons';

const detail = (id) => `/xe/${id}`;
const contact = '/lien-he';
const Svg = ({ html }) => <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: html }} />;
const Logo = () => <a className="brand-logo" href="/"><Svg html={IC.mark} /><span>FLY<b>CAR</b></span></a>;

// Nhấn Esc để đóng menu, bảng và cửa sổ QR
function useEsc(close) {
  useEffect(() => {
    const on = (e) => e.key === 'Escape' && close();
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  });
}

export function Header({ brands, cars }) {
  const [menu, setMenu] = useState(false); // menu điện thoại
  const [mega, setMega] = useState(false);
  const path = usePathname();
  const link = (on) => 'nav-link' + (on ? ' active' : '');
  const feat = cars.find((c) => c.featured) ?? cars[0];
  const wide = () => window.innerWidth > 900;
  const hover = (open) => () => wide() && setMega(open);
  const close = () => { setMenu(false); setMega(false); };

  useEsc(close);
  useEffect(() => { document.body.classList.toggle('nav-open', menu); }, [menu]);

  return (
    <>
      <header className="site-header scrolled" onMouseLeave={hover(false)}>
        <div className="container">
          <Logo />
          <nav className="nav-main">
            <div className="nav-item"><a className={link(path === '/')} href="/">Trang chủ</a></div>
            <div className="nav-item nav-item--mega" onMouseEnter={hover(true)}>
              <a className={link(path.startsWith('/xe'))} href="/xe" onClick={(e) => { if (!wide()) { e.preventDefault(); setMega(!mega); } }}>
                Xe <Svg html={IC.chev} />
              </a>
            </div>
            <div className="nav-item" onMouseEnter={hover(false)}><a className={link(path === contact)} href={contact}>Liên hệ</a></div>
          </nav>
          <div className="nav-right">
            <form className="nav-search" role="search" action="/xe">
              <span><Svg html={IC.search} /></span>
              <input type="search" name="q" placeholder="Tìm xe, hãng..." aria-label="Tìm kiếm" autoComplete="off" />
            </form>
            <a className="btn btn--sm btn--solid" href={contact}>Lái thử <Svg html={IC.arrow.replace('<svg', '<svg class="ic"')} /></a>
            <button className="nav-toggle" aria-label="Mở menu" onClick={() => setMenu(!menu)}><span></span></button>
          </div>
        </div>
      </header>
      <div className={'mega' + (mega ? ' open' : '')} onMouseEnter={hover(true)} onMouseLeave={hover(false)}>
        <div className="mega-inner">
          {brands.map((b) => (
            <div className="mega-col" key={b.id}>
              <h4>{b.logo && <img src={b.logo} alt="" />}{b.name}</h4>
              {cars.filter((c) => c.brand_id === b.id).map((c) => <a key={c.id} href={detail(c.id)}><b>{c.name}</b></a>)}
              <a href={`/xe?brand=${b.id}`} style={{ color: 'var(--accent-2)', border: 0, marginTop: 6, fontWeight: 600 }}>Xem tất cả {b.name} →</a>
            </div>
          ))}
          {feat && (
            <a className="mega-feature" href={detail(feat.id)} data-brand={feat.brand_id}>
              <span className="overline">Nổi bật</span>
              <h3>{feat.name}</h3>
              <span className="link-arrow">Khám phá <Svg html={IC.arrow} /></span>
              <img className="car" src={`/assets/cars/${feat.id}/colors/0.webp`} alt={feat.name} />
            </a>
          )}
        </div>
      </div>
      <div className={'scrim' + (menu || mega ? ' show' : '')} onClick={close} />
    </>
  );
}

export function Footer({ brands }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="row g-4 pb-5">
          <div className="col-12 col-lg-5 footer-brand">
            <Logo />
            <p>Không gian trưng bày siêu xe kỹ thuật số — nơi quy tụ những biểu tượng tốc độ của Ferrari, Lamborghini và Porsche. Khám phá từng đường nét qua công nghệ xem 360°.</p>
            <div className="socials">
              {SOC.map((s) => (
                <a key={s.l} href={s.h} target="_blank" rel="noopener" aria-label={s.l}>
                  <svg viewBox="0 0 24 24" fill="currentColor" dangerouslySetInnerHTML={{ __html: s.i }} />
                </a>
              ))}
            </div>
          </div>
          <div className="col-6 col-lg footer-col"><h5>Thương hiệu</h5>{brands.map((b) => <a key={b.id} href={`/xe?brand=${b.id}`}>{b.name}</a>)}</div>
          <div className="col-6 col-lg footer-col"><h5>Khám phá</h5><a href="/">Trang chủ</a><a href="/xe">Tất cả xe</a><a href={contact}>Đăng ký lái thử</a></div>
          <div className="col-12 col-lg footer-col"><h5>Liên hệ</h5><a href="tel:0338274244">0338 274 244</a><a href="mailto:kietne@mail.com">kietne@mail.com</a><a href="https://maps.app.goo.gl/" target="_blank" rel="noopener">140 Lê Trọng Tấn, Tây Thạnh, Tân Phú, TP.HCM</a></div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 FLYCAR — Đồ án Thiết kế Web.</span>
          <span className="disclaimer">Đồ án học tập phi thương mại. Tên hãng, logo và hình ảnh thuộc về các chủ sở hữu tương ứng; mô hình 3D dùng để minh hoạ.</span>
        </div>
      </div>
    </footer>
  );
}

export function Fab() {
  const [open, setOpen] = useState(false);
  const [qr, setQr] = useState(false);
  useEsc(() => { setOpen(false); setQr(false); });
  return (
    <>
      <div className={'fab' + (open ? ' open' : '')}>
        <div className="fab-menu">
          <a className="fab-item fab-phone" href="tel:0338274244"><span className="fab-label">0338 274 244</span><span className="fab-ic">📞</span></a>
          <button className="fab-item fab-zalo" type="button" onClick={() => { setQr(true); setOpen(false); }}>
            <span className="fab-label">Zalo</span><span className="fab-ic fab-ic-zalo">Zalo</span>
          </button>
        </div>
        <button className="fab-main" type="button" aria-label="Liên hệ nhanh" onClick={() => setOpen(!open)}>
          <svg className="fab-open" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 11.5a8.4 8.4 0 01-9 8.4 9 9 0 01-3.9-.9L3 20l1.3-3.9A8.4 8.4 0 1121 11.5z" /></svg>
          <svg className="fab-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
        </button>
      </div>
      <div className={'qr-modal' + (qr ? ' show' : '')} onClick={(e) => e.target === e.currentTarget && setQr(false)}>
        <div className="qr-box">
          <button className="qr-close" aria-label="Đóng" onClick={() => setQr(false)}>&times;</button>
          <span className="overline">Kết nối Zalo</span>
          <img src={`/assets/img/zalo-qr.png`} alt="Mã QR Zalo FLYCAR" />
          <p>Quét mã để chat Zalo với FLYCAR<br /><b>0338 274 244</b></p>
          <a className="btn btn--sm btn--solid" href="https://zalo.me/0338274244" target="_blank" rel="noopener">Mở Zalo</a>
        </div>
      </div>
    </>
  );
}
