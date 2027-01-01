// Aturan bab 8 PRD. Tanpa akses database, supaya mudah diuji dan diperiksa siapa pun.
// Semua angka batas dibaca dari pengaturan, bukan ditanam di tempat lain.

export type Pengaturan = {
  pengakuanPenuh: number; jarakDekat: number; jarakJauh: number; kotakPohon: number; hariLajang: number;
  ambangKota: number; pembulatanKota: number; jedaPengakuanHari: number; pengakuanPerBulan: number;
  permintaanPerHari: number; hariTidakKenal: number; hariTidakMenjawab: number; hariNamaDihapus: number;
};
export const BAWAAN: Pengaturan = {
  pengakuanPenuh: 5, jarakDekat: 5, jarakJauh: 12, kotakPohon: 3, hariLajang: 180,
  ambangKota: 100, pembulatanKota: 5, jedaPengakuanHari: 7, pengakuanPerBulan: 10,
  permintaanPerHari: 10, hariTidakKenal: 90, hariTidakMenjawab: 30, hariNamaDihapus: 365,
};

/** Berapa pengakuan kerabat dan relawan yang dibutuhkan, dari jumlah kerabat yang memenuhi syarat. */
export function kebutuhan(kerabat: number, p = BAWAAN): { kerabat: number; relawan: number } {
  if (kerabat >= p.pengakuanPenuh) return { kerabat: p.pengakuanPenuh, relawan: 0 };
  if (kerabat >= 2) return { kerabat, relawan: 1 };
  return { kerabat: Math.max(0, kerabat), relawan: 2 };
}
export function terverifikasi(d: { kerabat: number; mengakui: number; relawan: number }, p = BAWAAN): boolean {
  const k = kebutuhan(d.kerabat, p);
  return d.mengakui >= k.kerabat && d.relawan >= k.relawan;
}

/** a = langkah naik dari pemohon ke leluhur bersama, b = langkah naik dari pengaku. */
export function bolehMengakui(a: number, b: number): boolean {
  const selisih = a - b;
  return a + b > 0 && (selisih === 0 || selisih === 1);
}

export type Leluhur = 'ayah' | 'ibu' | 'kakekAyah' | 'nenekAyah' | 'kakekIbu' | 'nenekIbu';
export function pohonCukup(terisi: Leluhur[], p = BAWAAN): boolean {
  const s = new Set(terisi);
  const kakekNenek = [...s].filter((x) => x !== 'ayah' && x !== 'ibu').length;
  return s.size >= p.kotakPohon && kakekNenek >= 1;
}

export type Hubungan = 'dekat' | 'jauh' | 'bukan';
/** Jumlah langkah terkecil lewat leluhur bersama. null berarti tidak ada hubungan yang tercatat. */
export function golongan(jarak: number | null, p = BAWAAN): Hubungan {
  if (jarak === null || jarak > p.jarakJauh) return 'bukan';
  return jarak <= p.jarakDekat ? 'dekat' : 'jauh';
}
export function bolehTampilDiJodoh(d: { jarak: number | null; keluargaKawin: boolean; semarga: boolean; aMauSemarga: boolean; bMauSemarga: boolean }, p = BAWAAN): boolean {
  if (d.keluargaKawin || golongan(d.jarak, p) === 'dekat') return false;
  return !d.semarga || (d.aMauSemarga && d.bMauSemarga);
}

/** M5: jumlah kerabat di halaman depan. Muncul setelah 100 tercatat, dibulatkan ke bawah per 5. */
export function jumlahTampil(tercatat: number, terverifikasi: number, p = BAWAAN): { tercatat: number; terverifikasi: number } | null { const b = (n: number) => Math.floor(n / p.pembulatanKota) * p.pembulatanKota; return tercatat < 100 ? null : { tercatat: b(tercatat), terverifikasi: b(terverifikasi) }; }
export function tampilanKota(jumlah: number, p = BAWAAN): { teks: string; angka: number } | null {
  if (jumlah <= 0) return null;
  if (jumlah < p.pembulatanKota) return { teks: `kurang dari ${p.pembulatanKota}`, angka: 0 };
  const angka = Math.floor(jumlah / p.pembulatanKota) * p.pembulatanKota;
  return { teks: String(angka), angka };
}

/** Tanggal memakai bentuk YYYY-MM-DD supaya tidak bergeser karena zona waktu. */
export function tambahHari(tanggal: string, hari: number): string {
  const d = new Date(tanggal + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + hari);
  return d.toISOString().slice(0, 10);
}
export const lajangSampai = (dikonfirmasi: string, p = BAWAAN) => tambahHari(dikonfirmasi, p.hariLajang);
export const lajangBerlaku = (dikonfirmasi: string, hariIni: string, p = BAWAAN) => hariIni <= lajangSampai(dikonfirmasi, p);
export const kotaTerbuka = (laki: number, perempuan: number, p = BAWAAN) => laki >= p.ambangKota && perempuan >= p.ambangKota;

export function umur(lahir: string, hariIni: string): number {
  const [y, m, d] = lahir.split('-').map(Number), [Y, M, D] = hariIni.split('-').map(Number);
  return Y - y - (M < m || (M === m && D < d) ? 1 : 0);
}
export function jenisAkun(lahir: string, hariIni: string): 'penuh' | 'remaja' | 'ditolak' {
  const u = umur(lahir, hariIni);
  return u >= 18 ? 'penuh' : u >= 13 ? 'remaja' : 'ditolak';
}
