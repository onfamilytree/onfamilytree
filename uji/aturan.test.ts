import { adaTautan, bacaKode, mencurigakan, tautanDitahan, tulisKode } from '../src/aturan/pesan.ts';
import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import * as A from '../src/aturan/index.ts';
describe('14 contoh bab 8', () => {
  const tampil = (jarak: number | null) => A.bolehTampilDiJodoh({ jarak, keluargaKawin: false, semarga: false, aMauSemarga: false, bMauSemarga: false });
  it('sepupu satu disembunyikan', () => expect(tampil(2 + 2)).toBe(false));
  it('kakek bersaudara boleh, dengan penjelasan', () => { expect(tampil(6)).toBe(true); expect(A.golongan(6)).toBe('jauh'); });
  it('sepupu tingkat tiga boleh, dengan penjelasan', () => { expect(tampil(8)).toBe(true); expect(A.golongan(8)).toBe('jauh'); });
  it('anak sepupu disembunyikan', () => expect(tampil(5)).toBe(false));
  it('13 langkah tidak disebut saudara', () => { expect(tampil(13)).toBe(true); expect(A.golongan(13)).toBe('bukan'); });
  it('12 kerabat, 5 pengakuan', () => expect(A.terverifikasi({ kerabat: 12, mengakui: 5, relawan: 0 })).toBe(true));
  it('3 kerabat, 3 pengakuan dan 1 relawan', () => { expect(A.terverifikasi({ kerabat: 3, mengakui: 3, relawan: 1 })).toBe(true); expect(A.terverifikasi({ kerabat: 3, mengakui: 3, relawan: 0 })).toBe(false); });
  it('1 kerabat, 1 pengakuan dan 2 relawan', () => expect(A.terverifikasi({ kerabat: 1, mengakui: 1, relawan: 2 })).toBe(true));
  it('ibu serta kakek nenek dari ibu cukup', () => expect(A.pohonCukup(['ibu', 'kakekIbu', 'nenekIbu'])).toBe(true));
  it('ayah dan ibu saja belum cukup', () => expect(A.pohonCukup(['ayah', 'ibu'])).toBe(false));
  it('kota 87 tampil 85', () => expect(A.tampilanKota(87)?.teks).toBe('85'));
  it('kota 1 tampil kurang dari 5', () => expect(A.tampilanKota(1)?.teks).toBe('kurang dari 5'));
  it('lajang 1 Maret 2027 berlaku sampai 28 Agustus 2027', () => { expect(A.lajangSampai('2027-03-01')).toBe('2027-08-28'); expect(A.lajangBerlaku('2027-03-01', '2027-08-29')).toBe(false); });
  it('140 laki-laki dan 96 perempuan belum terbuka', () => expect(A.kotaTerbuka(140, 96)).toBe(false));
});
describe('sifat yang selalu benar', () => {
  it('kebutuhan tidak pernah melebihi kerabat yang ada', () => fc.assert(fc.property(fc.nat(500), (n) => A.kebutuhan(n).kerabat <= n)));
  it('kerabat dekat tidak pernah tampil di jodoh, apa pun pilihannya', () => fc.assert(fc.property(fc.integer({ min: 0, max: 5 }), fc.boolean(), fc.boolean(), fc.boolean(), (jarak, semarga, a, b) => !A.bolehTampilDiJodoh({ jarak, keluargaKawin: false, semarga, aMauSemarga: a, bMauSemarga: b }))));
  it('angka kota tidak pernah lebih besar dari aslinya', () => fc.assert(fc.property(fc.nat(100000), (n) => (A.tampilanKota(n)?.angka ?? 0) <= n)));
  it('ulang tahun ke-18 tepat di harinya', () => { expect(A.jenisAkun('2009-01-01', '2026-12-31')).toBe('remaja'); expect(A.jenisAkun('2009-01-01', '2027-01-01')).toBe('penuh'); });
});

import { letakKota } from '../src/aturan/kota.ts';
import { sebutan } from '../src/layanan/saudara.ts';
import { nomorGenerasi } from '../src/gambar/gambar.ts';
describe('sebutan, kota, dan nomor generasi (B12, F1, F3)', () => {
  it('sebutan dari dua arah', () => { for (const [a, b, s] of [[1, 1, 'Kalian bersaudara'], [2, 2, 'Kalian sepupu'], [3, 3, 'Kakek nenek kalian bersaudara'], [1, 0, 'Orang tuamu'], [0, 1, 'Anakmu'], [2, 1, 'Paman atau bibimu'], [1, 2, 'Keponakanmu'], [3, 1, 'Saudara kakek nenekmu'], [3, 2, 'Kalian kerabat jauh, jaraknya 5 langkah']] as const) expect(sebutan(a, b)).toBe(s); });
  it('kota dikenali dengan beberapa tulisan', () => { expect(letakKota('Kota Bandung')).toEqual(letakKota('bandung')); expect(letakKota('São Paulo')).not.toBeNull(); expect(letakKota('Desa Entah')).toBeNull(); });
  it('mengubah nomor leluhur menggeser semua keturunannya', () => { const f = (g: number) => ({ a: { n: 'A', g: 'L' as const, p: ['', ''], gen: g }, b: { n: 'B', g: 'L' as const, p: ['a', ''] }, me: { n: 'C', g: 'L' as const, p: ['b', 'x'] }, x: { n: 'X', g: 'P' as const, p: ['', ''] } }); expect(nomorGenerasi(f(3))).toEqual({ a: 3, b: 4, me: 5 }); expect(nomorGenerasi(f(10)).me).toBe(12); });
});

describe('isi pesan (K2, K3, K4, K6)', () => {
  it('mengenali tautan yang disamarkan, tanpa salah tangkap kalimat biasa', () => { for (const x of ['lihat https://a.b/c', 'buka www.contoh.net', 'klik bit.ly/xyz', 'situs ku.co.id ya', 'contoh (dot) com']) expect(adaTautan(x), x).toBe(true); for (const x of ['besok jam 10.30 ya', 'Aku di Jl. Merdeka no.5', 'oke...nanti saja', 'harganya Rp1.500.000']) expect(adaTautan(x), x).toBe(false); });
  it('peringatan uang dan kode', () => { for (const x of ['minta kode OTP nya', 'tolong transfer dulu', 'ada investasi bagus', '请转账给我']) expect(mencurigakan(x), x).toBe(true); expect(mencurigakan('Kapan pulang ke Bandung?')).toBe(false); });
  it('tautan ditahan 7 hari hanya di jodoh', () => { const h = Date.now(); expect(tautanDitahan('jodoh', new Date(h - 6.9 * 864e5), h)).toBe(true); expect(tautanDitahan('jodoh', new Date(h - 7.1 * 864e5), h)).toBe(false); expect(tautanDitahan('saudara', new Date(h), h)).toBe(false); });
  it('kode pemulihan bolak balik', () => { for (let i = 0; i < 200; i++) { const b = crypto.getRandomValues(new Uint8Array(32)), k = tulisKode(b); expect(k.replace(/-/g, '')).toHaveLength(52); expect(bacaKode(k.toLowerCase().replace(/-/g, ' '))).toEqual(b); } expect(bacaKode('ABCD')).toBeNull(); });
});
