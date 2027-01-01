/** Nama lain seseorang, disimpan satu per baris: jenis|nama. */
export const JENIS_NAMA = { panggilan: 'Nama panggilan', mandarin: 'Nama Mandarin', adat: 'Nama adat', baptis: 'Nama baptis', lama: 'Nama lama', aksara: 'Aksara lain', lain: 'Nama lain' } as const;
export type NamaLain = { jenis: keyof typeof JENIS_NAMA; nama: string };
export const MAKS_NAMA_LAIN = 8;
export const bacaNamaLain = (x?: string | null): NamaLain[] => (x ?? '').split('\n').map((b) => { const i = b.indexOf('|'); return { jenis: b.slice(0, i) as NamaLain['jenis'], nama: b.slice(i + 1).trim() }; }).filter((n) => n.jenis in JENIS_NAMA && n.nama);
export const tulisNamaLain = (L: NamaLain[]) => L.map((n) => ({ jenis: n.jenis in JENIS_NAMA ? n.jenis : ('lain' as const), nama: n.nama.replace(/[|\r\n]+/g, ' ').trim().slice(0, 80) })).filter((n) => n.nama).slice(0, MAKS_NAMA_LAIN).map((n) => `${n.jenis}|${n.nama}`).join('\n') || null;
/** Nama yang tampil di bawah nama utama: Mandarin dulu, lalu aksara lain, lalu adat. */
export const namaKedua = (x?: string | null, aksara?: string | null): string => { const L = bacaNamaLain(x); return (['mandarin', 'aksara', 'adat'] as const).map((j) => L.find((n) => n.jenis === j)?.nama).find(Boolean) ?? aksara ?? ''; };
