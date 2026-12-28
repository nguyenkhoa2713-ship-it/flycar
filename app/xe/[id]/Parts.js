'use client';
import { useEffect, useRef, useState } from 'react';
import Spin360 from '../../../lib/spin360';

export function Viewer({ id, fallback, name }) {
  const ref = useRef(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    let spin, cancelled = false;
    const dir = `/assets/cars/${id}/360`;
    const probe = new Image();
    probe.onload = () => { if (!cancelled) spin = new Spin360(ref.current, { dir, count: 36, ext: 'webp', autoRotate: true, sensitivity: 7 }); };
    probe.onerror = () => { if (!cancelled) setMissing(true); };
    probe.src = `${dir}/01.webp`;
    return () => { cancelled = true; if (spin) { spin.interacted = true; spin.destroy(); } };
  }, [id]);
  if (missing) return (
    <div className="d-360-viewer d-360-fallback"><img src={fallback} alt={name} /><div className="d-360-note">Chưa có ảnh 360° cho mẫu xe này.</div></div>
  );
  return <div className="d-360-viewer" ref={ref} />;
}

export function Colors({ id, colors }) {
  const [i, setI] = useState(0);
  const [noImg, setNoImg] = useState(false);
  return (
    <section className="section d-colors">
      <div className="container">
        <div className="section-head">
          <div className="left"><span className="overline">Cá nhân hoá</span><h2 className="section-title">Bảng màu đặc trưng</h2></div>
          <div className="d-color-current"><span className="text-dim">Màu đã chọn</span><strong>{colors[i].name}</strong></div>
        </div>
        {!noImg && <div className="d-color-stage"><img className="d-color-img" src={`/assets/cars/${id}/colors/${i}.webp`} alt={colors[i].name} onError={() => setNoImg(true)} /></div>}
        <div className="d-swatches">
          {colors.map((c, n) => <button key={c.name} className={'swatch' + (n === i ? ' active' : '')} title={c.name} aria-label={c.name} style={{ '--sw': c.hex }} onClick={() => setI(n)} />)}
        </div>
      </div>
    </section>
  );
}

export function Gallery({ images, name }) {
  const ref = useRef(null);
  const move = (dir) => ref.current.scrollBy({ left: dir * ((ref.current.firstElementChild?.offsetWidth ?? 380) + 20), behavior: 'smooth' });
  return (
    <section className="section d-gallery">
      <div className="container">
        <div className="section-head">
          <div className="left"><span className="overline">Thư viện</span><h2 className="section-title">Góc nhìn cận cảnh</h2></div>
          <div className="carousel-nav">
            <button className="cbtn" aria-label="Ảnh trước" onClick={() => move(-1)}>‹</button>
            <button className="cbtn" aria-label="Ảnh sau" onClick={() => move(1)}>›</button>
          </div>
        </div>
      </div>
      <div className="d-gallery-track" ref={ref}>
        {images.map((src) => <div className="d-gal-item" key={src}><img src={src} alt={name} loading="lazy" draggable={false} /></div>)}
      </div>
    </section>
  );
}

// CSS cũ đổi màu theo body[data-brand] và để header trong suốt trên ảnh đầu trang
export function Theme({ brand }) {
  useEffect(() => {
    const header = document.querySelector('.site-header');
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > window.innerHeight * 0.72);
    if (brand) document.body.dataset.brand = brand;
    document.body.classList.add('page-hero');
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      header.classList.add('scrolled');
      document.body.classList.remove('page-hero');
      delete document.body.dataset.brand;
    };
  }, [brand]);
  return null;
}
