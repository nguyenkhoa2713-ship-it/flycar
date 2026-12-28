import test from 'node:test';
import assert from 'node:assert/strict';
import { power, price, SORTS, parseColors } from '../lib/cars.mjs';
import { RULES, cleanPhone } from '../lib/rules.mjs';

test('số điện thoại', () => {
  for (const ok of ['0901234567', '0901 234 567', '+84901234567']) assert.equal(RULES.phone(ok), '');
  for (const bad of ['--------', '12345', '09012345678']) assert.notEqual(RULES.phone(bad), '');
  assert.equal(cleanPhone('(090) 123-4567'), '0901234567');
});
test('họ tên, email, ngày', () => {
  assert.notEqual(RULES.name(' a '), '');
  assert.notEqual(RULES.email('a@b'), '');
  assert.notEqual(RULES.date('2020-01-01', '2026-01-01'), '');
  assert.equal(RULES.date('', '2026-01-01'), '');
});
test('giá, công suất, sắp xếp', () => {
  assert.equal(price(9500000000), '9,5 tỷ ₫');
  assert.equal(power({ specs: { power: '1.000 cv' } }), 1000);
  assert.equal(power({ specs: {} }), 0);
  assert.deepEqual([{ price: 2 }, { price: 1 }].sort(SORTS['price-asc']).map((c) => c.price), [1, 2]);
});
test('đọc danh sách màu', () => {
  assert.deepEqual(parseColors('Đỏ Rosso #da291c\n\n'), [{ name: 'Đỏ Rosso', hex: '#da291c' }]);
  assert.throws(() => parseColors('đỏ'));
});
