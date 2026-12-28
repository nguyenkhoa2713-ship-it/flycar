import { get } from '../../lib/supabase';
import Form from './Form';
import './contact.css';

export const metadata = { title: 'Liên hệ & Đăng ký lái thử — FLYCAR' };
const MAP = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1959.5328507948184!2d106.62947182161255!3d10.806279985192164!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752be27d8b4f4d%3A0x92dcba2950430867!2sHCMC%20University%20of%20Industry%20and%20Trade!5e0!3m2!1sen!2s!4v1780313716164!5m2!1sen!2s';
const INFO = [
  ['📍', 'Địa chỉ', '140 Lê Trọng Tấn, Tây Thạnh, Tân Phú, TP. Hồ Chí Minh'],
  ['📞', 'Hotline / Zalo', <a key="p" href="tel:0338274244">0338 274 244</a>],
  ['✉️', 'Email', <a key="e" href="mailto:kietne@mail.com">kietne@mail.com</a>],
  ['🕐', 'Giờ mở cửa', 'Thứ 2 – Chủ nhật: 08:00 – 20:00'],
];

const FAQ = [
  ['Bao lâu thì tôi được liên hệ?', 'Đội ngũ FLYCAR sẽ liên hệ trong vòng 24 giờ sau khi bạn gửi đăng ký.'],
  ['Showroom mở cửa lúc nào?', 'Thứ 2 đến Chủ nhật, từ 08:00 đến 20:00.'],
  ['Muốn đổi hoặc hủy lịch thì làm sao?', 'Gọi hoặc nhắn Zalo số 0338 274 244.'],
  ['Thông tin tôi gửi được dùng thế nào?', 'Được lưu lại để liên hệ tư vấn lái thử.'],
];

export default async function Page({ searchParams }) {
  const { id } = await searchParams;
  const [brands, cars] = await Promise.all([get('brands'), get('cars')]);
  return (
    <>
      <section className="c-hero">
        <div className="container">
          <span className="overline">Liên hệ</span>
          <h1 className="display c-hero-title">Đăng ký lái thử</h1>
          <p className="lede">Để lại thông tin, đội ngũ FLYCAR sẽ liên hệ trong vòng 24 giờ để sắp xếp buổi lái thử riêng tư cùng chiếc xe bạn mơ ước.</p>
        </div>
      </section>
      <section className="section--tight">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-7 c-form-wrap"><Form key={String(id)} brands={brands} cars={cars} carId={id} /></div>
            <aside className="col-lg-5 c-info">
              <div className="c-info-card">
                <h3>Showroom FLYCAR</h3>
                <ul className="c-info-list">
                  {INFO.map(([icon, title, value]) => <li key={title}><span className="c-ic">{icon}</span><div><b>{title}</b><p>{value}</p></div></li>)}
                </ul>
              </div>
              <div className="c-map"><iframe title="Bản đồ FLYCAR Showroom" src={MAP} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div>
            </aside>
          </div>
          <div className="faq">
            <h2 className="section-title">Câu hỏi thường gặp</h2>
            {FAQ.map(([q, a]) => <details key={q} name="faq"><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </div>
      </section>
    </>
  );
}
