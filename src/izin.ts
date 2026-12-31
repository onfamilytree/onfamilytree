/** Masa uji: hanya email di EMAIL_UJI yang boleh masuk. Kosong berarti terbuka untuk semua orang. */
export function bolehMasuk(email: unknown, daftar = process.env.EMAIL_UJI): boolean {
  const isi = (daftar ?? '').toLowerCase().split(/[\s,;]+/).filter(Boolean);
  return isi.length === 0 || (typeof email === 'string' && isi.includes(email.trim().toLowerCase()));
}
