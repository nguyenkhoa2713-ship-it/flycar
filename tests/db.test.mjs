// Kiểm tra phân quyền database trên Postgres chạy trong bộ nhớ (không đụng Supabase thật)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const ADMIN = '00000000-0000-0000-0000-00000000000a';
const USER = '00000000-0000-0000-0000-00000000000b';

test('phân quyền RLS', async () => {
  const db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('t.uid', true), '')::uuid$$;
    grant usage on schema auth, public to anon, authenticated;`);
  for (const f of ['schema', 'cars', 'admin', 'admin-cars']) await db.exec(readFileSync(new URL(`../supabase/${f}.sql`, import.meta.url), 'utf8'));
  await db.exec(`insert into auth.users values ('${ADMIN}'), ('${USER}'); insert into admins values ('${ADMIN}');`);
  const as = async (role, uid = '') => db.exec(`reset role; set t.uid = '${uid}'; set role ${role}`);
  const add = "insert into cars (id, brand_id, name, price) values ('t', 'ferrari', 'T', 1) returning id";

  await as('anon');
  await db.query("insert into test_drives (full_name, phone, email) values ('Kh', '0901234567', 'a@b.co')");
  await assert.rejects(db.query('select * from test_drives'));
  await assert.rejects(db.query(add));
  await assert.rejects(db.query('delete from cars'));

  await as('authenticated', USER);
  assert.equal((await db.query('select * from test_drives')).rows.length, 0);
  await assert.rejects(db.query(add));
  assert.equal((await db.query('delete from cars returning id')).rows.length, 0);

  await as('authenticated', ADMIN);
  assert.equal((await db.query('select * from test_drives')).rows.length, 1);
  assert.equal((await db.query(add)).rows.length, 1);
  assert.equal((await db.query("delete from cars where id = 't' returning id")).rows.length, 1);
});
