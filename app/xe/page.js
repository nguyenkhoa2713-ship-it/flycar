import CarList from './CarList';
import { get } from '../../lib/supabase';

export default async function Page({ searchParams }) {
  const { brand = 'all', q = '' } = await searchParams;
  const [brands, cars] = await Promise.all([get('brands'), get('cars')]);
  return (
    <>
      <section className="list-hero">
        <div className="container">
          <span className="overline">Bộ sưu tập</span>
          <h1 className="display list-hero-title">Tất cả các xe</h1>
          <p className="lede">Tuyển chọn những biểu tượng tốc độ từ ba thương hiệu huyền thoại.</p>
        </div>
      </section>
      <CarList brands={brands} cars={cars} initialBrand={String(brand)} initialQuery={String(q)} />
    </>
  );
}
