// Aturan alamat marga. Tanpa akses database.
export const PEMBUKA_MARGA = 5, ANTREAN_MARGA = 3;
/** Nama yang dipakai situs sendiri atau bisa menipu pengunjung (M25). */
const DIPAKAI = new Set('www admin api mail email smtp imap pop masuk login akun app aplikasi world dunia bantuan help support status blog dev staging test uji cdn static ns ns1 ns2 ftp vpn autodiscover autoconfig onfamilytree official resmi secure bank pay bayar'.split(' '));
/** Contoh di halaman depan. Bisa ditambah siapa saja, urutannya dari barat ke timur Indonesia. */
export const CONTOH_MARGA: [string, string[]][] = [
  ['Batak Toba', ['Simanjuntak', 'Sinaga', 'Situmorang', 'Panjaitan', 'Hutapea', 'Sihombing', 'Manurung', 'Nainggolan']],
  ['Mandailing dan Angkola', ['Nasution', 'Lubis', 'Siregar', 'Harahap', 'Hasibuan', 'Rangkuti']],
  ['Karo', ['Ginting', 'Sembiring', 'Tarigan', 'Perangin-angin', 'Karo-karo']],
  ['Simalungun', ['Purba', 'Saragih', 'Damanik']],
  ['Nias', ['Zebua', 'Harefa', 'Telaumbanua', 'Zega']],
  ['Minangkabau', ['Koto', 'Piliang', 'Caniago', 'Sikumbang', 'Tanjung', 'Guci']],
  ['Minahasa', ['Wowor', 'Lumintang', 'Mandagi', 'Waworuntu']],
  ['Maluku', ['Pattiasina', 'Latuconsina', 'Matulessy', 'Tuasikal']],
  ['Papua', ['Rumbiak', 'Wanggai', 'Rumkorem']],
  ['Tionghoa', ['Tan', 'Lim', 'Huang', 'Chang', 'Chen']],
];
export const slugMarga = (t: string) => t.replace(/[ıİ]/g, 'i').normalize('NFD').replace(/[\u0300-\u036f'’`.]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
/** Marga yang alamatnya boleh dibuka sebelum ada yang meminta. */
export const alamatSah = (s: string) => /^[a-z][a-z0-9-]{0,38}[a-z0-9]$/.test(s) && !s.includes('--') && !DIPAKAI.has(s);
export const namaDariSlug = (s: string) => s.replace(/(^|-)([a-z])/g, (_, a, b) => (a ? ' ' : '') + b.toUpperCase());
export type TahapMarga = 'kosong' | 'diminta' | 'antre' | 'terbuka';
export const tahapMarga = (m: { peminta: number; terkumpul: number; dibuka: unknown } | null | undefined): TahapMarga => !m || !m.peminta && !m.dibuka ? 'kosong' : m.dibuka ? 'terbuka' : m.peminta >= ANTREAN_MARGA ? 'antre' : 'diminta';
const pendek = (x: string) => x.replace(/^https:\/\//, '');
export const ajakan = (nama: string, tautan: string, m: { terkumpul: number; dibuka: unknown } | null) => m?.dibuka
  ? `Halaman marga ${nama} sudah terbuka di OnFamilyTree. Kamu ${nama} juga? Catat keluargamu di sini: ${pendek(tautan)}`
  : `Kamu bermarga ${nama}? Halaman marganya terbuka kalau ${PEMBUKA_MARGA} orang dari satu keluarga dekat ikut${m?.terkumpul ? `, sekarang sudah ${m.terkumpul}` : ''}. Ajak orang tua, saudara, atau sepupumu: ${pendek(tautan)}`;
/** Marga dari luar Indonesia di galaksi: nama, negara, besar bintang. */
export const MARGA_DUNIA: [string, string, number][] = [['Wang 王', 'Tiongkok', 19], ['Li 李', 'Tiongkok', 19], ['Nguyễn', 'Vietnam', 17], ['Devi', 'India', 18], ['Singh', 'India', 17], ['García', 'Spanyol', 14], ['Mohamed', 'Mesir', 15], ['Silva', 'Brasil', 15], ['Smith', 'Inggris', 14], ['Kim 김', 'Korea Selatan', 15], ['Müller', 'Jerman', 11], ['Diallo', 'Guinea', 12], ['Hernández', 'Meksiko', 13], ['Sato 佐藤', 'Jepang', 12], ['Ivanov', 'Rusia', 11], ['Nkosi', 'Afrika Selatan', 11], ['Yılmaz', 'Turki', 12], ['Rossi', 'Italia', 10], ['Quispe', 'Peru', 11], ['Mwangi', 'Kenya', 11], ['Martin', 'Prancis', 10], ['Dela Cruz', 'Filipina', 12], ['Traoré', 'Mali', 11], ['Nowak', 'Polandia', 10], ['Cohen', 'Israel', 10], ['Andersson', 'Swedia', 10], ['Mensah', 'Ghana', 11], ['Perera', 'Sri Lanka', 11], ['Murphy', 'Irlandia', 10], ['Dlamini', 'Eswatini', 11], ['Ibrahim', 'Nigeria', 13], ['Banda', 'Malawi', 10]];
/** Marga yang disebut di video penjelasan, di luar yang sudah ada di atas. */
const MARGA_VIDEO = ['Taylor', 'Clark', 'Schmidt', 'Weber', 'Fischer', 'Tanaka', 'Suzuki', 'Yamamoto', 'Haddad', 'Khoury', 'Najjar', 'Mansour'];
/** Alamatnya aktif tanpa menunggu ada yang meminta. */
export const MARGA_UMUM = new Set([...CONTOH_MARGA.flatMap(([, m]) => m), ...MARGA_DUNIA.map(([m]) => m), ...MARGA_VIDEO].map(slugMarga));

/** G2 dan M13: ejaan yang bisa berasal dari marga yang sama. Satu ejaan bisa masuk lebih dari satu kelompok, misalnya Wong. Silakan ditambah. */
export const EJAAN: { asal?: string; nama: string[] }[] = [
  { asal: '林', nama: ['Lim', 'Liem', 'Lin', 'Lam'] }, { asal: '陳', nama: ['Tan', 'Chen', 'Chan'] }, { asal: '黃', nama: ['Oei', 'Oey', 'Ng', 'Huang', 'Wong'] }, { asal: '王', nama: ['Ong', 'Wang', 'Wong'] },
  { asal: '吳', nama: ['Go', 'Gouw', 'Goh', 'Wu', 'Ng'] }, { asal: '李', nama: ['Lie', 'Li', 'Lee'] }, { asal: '張', nama: ['Thio', 'Tio', 'Teo', 'Zhang', 'Chang', 'Cheung'] }, { asal: '劉', nama: ['Lauw', 'Lau', 'Liu', 'Low'] },
  { asal: '蔡', nama: ['Tjoa', 'Chua', 'Cai', 'Tsai'] }, { asal: '楊', nama: ['Njoo', 'Nyoo', 'Yeo', 'Yang', 'Yeung'] }, { asal: '葉', nama: ['Yap', 'Jap', 'Ye', 'Yip'] }, { asal: '鄭', nama: ['The', 'Tee', 'Zheng', 'Cheng'] },
  { asal: '許', nama: ['Kho', 'Khouw', 'Xu', 'Hsu'] }, { asal: '郭', nama: ['Kwee', 'Kwik', 'Kwok', 'Guo'] }, { asal: '徐', nama: ['Tjhie', 'Xu', 'Hsu', 'Chui'] },
  { nama: ['Caniago', 'Chaniago'] }, { nama: ['Guci', 'Gutji'] }, { nama: ['Rangkuti', 'Rangkuty'] }, { nama: ['Perangin-angin', 'Peranginangin'] }, { nama: ['Karo-karo', 'Karokaro'] },
];
export const ejaanLain = (slug: string) => EJAAN.filter((e) => e.nama.some((n) => slugMarga(n) === slug)).map((e) => ({ asal: e.asal ?? null, nama: e.nama.filter((n) => slugMarga(n) !== slug).map((n) => ({ nama: n, slug: slugMarga(n) })) }));
