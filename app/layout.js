import 'bootstrap/dist/css/bootstrap.min.css';
import './style.css';
import './home.css';
import './list.css';
import './theme.css';
import './a11y.css';
import { Header, Footer, Fab } from './Chrome';
import Effects from './Effects';
import { get } from '../lib/supabase';

export const metadata = { title: 'Bộ sưu tập xe — FLYCAR' };

export default async function Layout({ children }) {
  // Lỗi Supabase thì header/footer vẫn hiện, chỉ thiếu danh sách
  const [brands, cars] = await Promise.all([get('brands'), get('cars')]).catch(() => [[], []]);
  return (
    <html lang="vi" data-bs-theme="dark">
      <body>
        <Header brands={brands} cars={cars} />
        <main>{children}</main>
        <Footer brands={brands} />
        <Fab />
        <Effects />
      </body>
    </html>
  );
}
