// Memasang tabel. Jalankan dengan akun pemilik database: DATABASE_ADMIN_URL
import pg from 'pg'; import * as webpush from 'web-push'; import { readFileSync, readdirSync } from 'node:fs'; import { getMigrations } from 'better-auth/db/migration'; import { emailOTP } from 'better-auth/plugins';
export async function pasang(url: string) {
  const k = new pg.Pool({ connectionString: url });
  try {
    const { runMigrations } = await getMigrations({ database: k, secret: 'hanya-untuk-membuat-tabel-tidak-dipakai', plugins: [emailOTP({ async sendVerificationOTP() {} })] });
    await runMigrations();
    await k.query('create table if not exists versi_skema (nama text primary key, waktu timestamptz not null default now())');
    const dir = new URL('../db/', import.meta.url);
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.sql')).sort()) {
      if ((await k.query('select 1 from versi_skema where nama=$1', [f])).rowCount) continue;
      const c = await k.connect();
      try { await c.query('begin'); await c.query(readFileSync(new URL(f, dir), 'utf8')); await c.query('insert into versi_skema (nama) values ($1)', [f]); await c.query('commit'); } catch (e) { await c.query('rollback'); throw e; } finally { c.release(); }
      console.log('terpasang', f);
    }
    if (!(await k.query('select 1 from kunci_dorong')).rowCount) { const v = webpush.generateVAPIDKeys(); await k.query('insert into kunci_dorong (publik, pribadi) values ($1,$2) on conflict do nothing', [v.publicKey, v.privateKey]); }
    for (const [peran, sandi] of [['oft_app', process.env.SANDI_APP], ['oft_publik', process.env.SANDI_PUBLIK]] as const) if (sandi) await k.query(`alter role ${peran} password ${pg.escapeLiteral(sandi)}`);
  } finally { await k.end(); }
}
if (process.argv[1]?.endsWith('pasang-db.ts')) await pasang(process.env.DATABASE_ADMIN_URL ?? (() => { throw new Error('Isi DATABASE_ADMIN_URL'); })());
