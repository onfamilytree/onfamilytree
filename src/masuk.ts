import { betterAuth } from 'better-auth';
import { emailOTP } from 'better-auth/plugins';
import { kolamApp } from './db.ts';
import { pilihBahasa } from './bahasa.ts';
import { bolehMendaftar } from './izin.ts';
import { tulisSurat } from './layanan/surat.ts';

const rahasia = () => { const s = process.env.BETTER_AUTH_SECRET; if (!s || s.length < 32) throw new Error('Isi BETTER_AUTH_SECRET minimal 32 karakter'); return s; };
const buat = () => betterAuth({
  appName: 'OnFamilyTree', secret: rahasia(), baseURL: process.env.SITUS_URL ?? 'http://localhost:3000', database: kolamApp(),
  // M25: tanpa domain, jadi kuki tidak pernah dikirim ke alamat marga
  advanced: { crossSubDomainCookies: { enabled: false }, defaultCookieAttributes: { sameSite: 'lax', httpOnly: true } },
  // Batas per jaringan. Satu rumah sering memakai satu alamat internet, jadi angkanya dibuat longgar. Batas per email ada di rute API.
  rateLimit: { enabled: true, window: 60, max: 120, customRules: { '/email-otp/send-verification-otp': { window: 60, max: 20 }, '/sign-in/email-otp': { window: 60, max: 30 }, '/sign-in/social': { window: 60, max: 30 } } },
  session: { expiresIn: 60 * 60 * 24 * 30, cookieCache: { enabled: false } },
  ...(process.env.GOOGLE_CLIENT_ID ? { socialProviders: { google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET! } } } : {}),
  // Berlaku juga untuk Google: akun baru di luar daftar uji tidak dibuat
  databaseHooks: { user: { create: { async before(u) { return (await bolehMendaftar(kolamApp(), u.email.trim().toLowerCase())) ? undefined : false; } } } },
  plugins: [emailOTP({
    otpLength: 6, expiresIn: 600, allowedAttempts: 5, storeOTP: 'hashed',
    async sendVerificationOTP({ email, otp }, ctx) { const h = ctx?.request?.headers ?? ctx?.headers; await tulisSurat(kolamApp(), { ke: email, menit: 10, bahasa: pilihBahasa(/(?:^|;\s*)bahasa=(\w\w)/.exec(h?.get('cookie') ?? '')?.[1], h?.get('accept-language'), decodeURIComponent(/(?:^|;\s*)zona=([\w%+.-]+)/.exec(h?.get('cookie') ?? '')?.[1] ?? '')), judul: 'Kode masuk OnFamilyTree', isi: `Kode masukmu: ${otp}\n\nBerlaku 10 menit. Jangan berikan kode ini kepada siapa pun.` }); },
  })],
});
let isi: ReturnType<typeof buat> | undefined;
export const masuk = () => (isi ??= buat());
