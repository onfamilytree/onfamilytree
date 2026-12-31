import { execFileSync } from 'node:child_process'; import { mkdtempSync, rmSync, chmodSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
import { pasang } from '../scripts/pasang-db.ts';
/** Menyalakan PostgreSQL sementara untuk uji, kecuali DATABASE_UJI_URL diisi. */
export default async function () {
  let url = process.env.DATABASE_UJI_URL, bersih = () => {};
  if (!url) {
    const bin = execFileSync('sh', ['-c', 'ls -d /usr/lib/postgresql/*/bin | sort -V | tail -1']).toString().trim(), dir = mkdtempSync(join(tmpdir(), 'oft-')), akar = process.getuid?.() === 0;
    chmodSync(dir, 0o777);
    const j = (f: string, a: string[]) => akar ? execFileSync('runuser', ['-u', 'postgres', '--', join(bin, f), ...a], { stdio: 'ignore', cwd: '/' }) : execFileSync(join(bin, f), a, { stdio: 'ignore' });
    const d = join(dir, 'd'); j('initdb', ['-D', d, '-U', 'postgres', '-A', 'trust', '-E', 'UTF8']); j('pg_ctl', ['-D', d, '-o', `-p 5599 -k ${dir} -c listen_addresses=127.0.0.1`, '-l', join(dir, 'log'), '-w', 'start']);
    url = 'postgres://postgres@127.0.0.1:5599/postgres'; bersih = () => { j('pg_ctl', ['-D', d, '-m', 'immediate', 'stop']); rmSync(dir, { recursive: true, force: true }); };
  }
  await pasang(url);
  const pakai = (u: string) => { const x = new URL(url!); x.username = u; x.password = ''; return x.toString(); };
  Object.assign(process.env, { DATABASE_ADMIN_URL: url, DATABASE_URL: pakai('oft_app'), DATABASE_PUBLIK_URL: pakai('oft_publik'), BETTER_AUTH_SECRET: 'rahasia-khusus-uji-0123456789-abcdef', SITUS_URL: 'http://localhost:3000', BETTER_AUTH_TELEMETRY: '0' });
  return bersih;
}
