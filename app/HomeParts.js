'use client';
import { useEffect, useRef } from 'react';
import Spin360 from '../lib/spin360';

export function BrandCarousel({ children }) {
  const ref = useRef(null);
  const move = (dir) => ref.current.scrollBy({ left: dir * ((ref.current.firstElementChild?.offsetWidth ?? 336) + 24), behavior: 'smooth' });
  return (
    <>
      <div className="container">
        <div className="section-head">
          <div className="left"><span className="overline">Thương hiệu</span><h2 className="section-title">Những huyền thoại tốc độ</h2></div>
          <div className="carousel-nav">
            <button className="cbtn" aria-label="Trước" onClick={() => move(-1)}>‹</button>
            <button className="cbtn" aria-label="Sau" onClick={() => move(1)}>›</button>
          </div>
        </div>
      </div>
      <div className="brand-track" ref={ref}>{children}</div>
    </>
  );
}

export function Spotlight({ id }) {
  const ref = useRef(null);
  useEffect(() => {
    const spin = new Spin360(ref.current, { dir: `/assets/cars/${id}/360`, count: 36, ext: 'webp', autoRotate: true, sensitivity: 6 });
    return () => { spin.interacted = true; spin.destroy(); };
  }, [id]);
  return <div className="spotlight-spin" ref={ref} />;
}
