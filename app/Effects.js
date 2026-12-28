'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const TARGETS = '.section-head, .hero-inner > *, .stat, .car-card, .spotlight-text, .spotlight-visual, .cta-inner, .d-block-media, .d-block-text, .spec-item, .d-statement-text, .c-form-wrap, .c-info';

export default function Effects() {
  const path = usePathname();
  useEffect(() => {
    if (path === '/admin' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const off = [];
    const on = (el, type, fn, opt) => { el.addEventListener(type, fn, opt); off.push(() => el.removeEventListener(type, fn, opt)); };
    const watch = (els, run, threshold) => {
      const io = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold });
      els.forEach((el) => io.observe(el));
      off.push(() => io.disconnect());
    };

    // Hiện dần khi cuộn tới (CSS [data-reveal] của web cũ)
    const items = document.querySelectorAll(TARGETS);
    items.forEach((el) => el.setAttribute('data-reveal', ''));
    watch(items, (el) => el.classList.add('in'), 0.12);

    // Số liệu chạy từ 0; giữ số đích trong data-to
    const nums = document.querySelectorAll('.stat b');
    nums.forEach((el) => { el.dataset.to ??= el.textContent.replace(/\D/g, ''); });
    watch(nums, (el) => {
      let start;
      const tick = (t) => {
        start ??= t;
        const p = Math.min((t - start) / 1400, 1);
        el.textContent = Math.round(el.dataset.to * (1 - (1 - p) ** 3)).toLocaleString('vi-VN');
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, 0.6);

    // Kéo dải thương hiệu bằng chuột
    const track = document.querySelector('.brand-track');
    if (track) {
      let from = null, moved = false;
      on(track, 'mousedown', (e) => { e.preventDefault(); from = { x: e.pageX, left: track.scrollLeft }; moved = false; });
      on(window, 'mousemove', (e) => {
        if (!from) return;
        if (Math.abs(e.pageX - from.x) > 4) { moved = true; track.classList.add('drag'); }
        track.scrollLeft = from.left - (e.pageX - from.x);
      });
      on(window, 'mouseup', () => { from = null; track.classList.remove('drag'); });
      on(track, 'click', (e) => { if (moved) e.preventDefault(); }, true);
    }

    // Thanh tiến trình cuộn ở trang chi tiết
    const bar = document.querySelector('.scroll-progress');
    if (bar) on(window, 'scroll', () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
    }, { passive: true });

    return () => off.forEach((f) => f());
  }, [path]);
  return null;
}
