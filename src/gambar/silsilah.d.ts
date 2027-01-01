export type Kotak = { n: string; g: 'L' | 'P' | ''; d?: boolean; h?: boolean; p: string[]; lahir?: number | null; v?: number; sah?: boolean; akun?: boolean; gen?: number | null; dua?: string; lain?: string; foto?: string | null };
export type Keluarga = Record<string, Kotak>;
export type S = { has: (id: string) => boolean; par: (id: string) => string[]; kids: (id: string) => string[]; sibs: (id: string) => string[]; mates: (id: string) => string[]; rel: (id: string) => [string, ...unknown[]]; jauh: (id: string) => { a: number; b: number; via: string; path: string[] } | null };
export const Silsilah: (fam: Keluarga, pairs: string[][]) => S;
export const Rumpun: (S: S, fam: Keluarga, up: number, akar?: string) => [string, number, number][];
