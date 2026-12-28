'use client';
import { useEffect, useRef, useState } from 'react';
import './scene.css';

const FRAMES = 36;

// Cuộn trang = xoay xe; thông số hiện lần lượt
export default function ScrollScene({ id, name, specs }) {
  const box = useRef(null);
  const [frame, setFrame] = useState(1);
  const [shown, setShown] = useState(0);
  const src = (n) => `/assets/cars/${id}/360/${String(n).padStart(2, '0')}.webp`;

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(specs.length); return; }
    for (let n = 1; n <= FRAMES; n++) new Image().src = src(n);
    const onScroll = () => {
      const r = box.current.getBoundingClientRect();
      const p = Math.min(Math.max(-r.top / (r.height - window.innerHeight), 0), 1);
      setFrame(1 + Math.round(p * (FRAMES - 1)));
      setShown(Math.min(specs.length, Math.floor(p * (specs.length + 1))));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [id]);

  return (
    <section className="scene" ref={box}>
      <div className="scene-stick">
        <h2 className="section-title">{name}</h2>
        <img src={src(frame)} alt={name} draggable={false} />
        <ul>
          {specs.map(([value, label], i) => <li key={label} className={i < shown ? 'on' : ''}><b>{value}</b><span>{label}</span></li>)}
        </ul>
        <a className="btn btn--solid" href={`/xe/${id}`}>Xem chi tiết</a>
      </div>
    </section>
  );
}
