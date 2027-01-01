// Silsilah: setiap orang { n: nama, g: 'L' | 'P', d: wafat, p: [id ayah, id ibu] }, pasangan disimpan terpisah.
export const Silsilah = (fam, pairs) => {
  const has = (id) => !!(fam[id] && fam[id].n), par = (id) => ((fam[id] && fam[id].p) || []).filter(Boolean), kidMap = {}, mateMap = {}; Object.keys(fam).forEach((k) => { if (has(k)) par(k).forEach((x) => (kidMap[x] = kidMap[x] || []).push(k)); }); pairs.forEach(([a, b]) => { (mateMap[a] = mateMap[a] || []).push(b); (mateMap[b] = mateMap[b] || []).push(a); }); const kids = (id) => kidMap[id] || [];
  const sibs = (id) => [...new Set(par(id).flatMap(kids))].filter((k) => k !== id), mates = (id) => [...new Set([...(mateMap[id] || []), ...kids(id).flatMap(par).filter((k) => k !== id && has(k))])];
  // Leluhur bersama terdekat: a langkah dari aku, b langkah dari orang itu, dan jalur lengkapnya
  const relMap = {}, ingat = {}, naik = (id) => { if (ingat[id]) return ingat[id]; const M = { [id]: [id] }, Q = [id]; while (Q.length) { const x = Q.shift(); par(x).forEach((y) => { if (!M[y]) { M[y] = [...M[x], y]; Q.push(y); } }); } return (ingat[id] = M); };
  const jauh = (id) => { const A = naik('me'), B = naik(id), c = Object.keys(A).filter((k) => B[k]).sort((x, y) => A[x].length + B[x].length - A[y].length - B[y].length || (has(y) ? 1 : 0) - (has(x) ? 1 : 0))[0]; return c ? { a: A[c].length - 1, b: B[c].length - 1, via: c, path: [...A[c], ...B[c].slice(0, -1).reverse()] } : null; };
  // Hubungan seseorang dengan "aku", lengkap dengan jalurnya
  const rel = (id) => {
    const g = fam[id] && fam[id].g, me = 'me', P = par(me); if (id === me) return ['Kamu'];
    if (P.includes(id)) return [g === 'P' ? 'Ibu' : 'Ayah', 'ortu'];
    const both = par(id).filter((x) => P.includes(x)); if (both.length) { const half = both.length === 1 && P.length > 1; return [half ? (fam[both[0]].g === 'P' ? 'Saudara seibu' : 'Saudara seayah') : 'Saudara kandung', 'saudara', both]; }
    if (mates(me).includes(id)) return ['Pasangan']; if (kids(me).includes(id)) return ['Anak'];
    for (const x of P) { if (par(x).includes(id)) return [g === 'P' ? 'Nenek' : 'Kakek']; if (sibs(x).includes(id)) return [g === 'P' ? 'Bibi' : 'Paman', 'paman', x]; for (const y of sibs(x)) { if (kids(y).includes(id)) return ['Sepupu', 'sepupu', x, y]; if (mates(y).includes(id)) return [g === 'P' ? 'Bibi' : 'Paman']; for (const z of kids(y)) if (kids(z).includes(id)) return ['Anak sepupu']; } if (mates(x).includes(id)) return [g === 'P' ? 'Ibu tiri' : 'Ayah tiri']; for (const y of par(x)) if (par(y).includes(id)) return ['Buyut']; }
    for (const x of sibs(me)) { if (kids(x).includes(id)) return ['Keponakan']; if (mates(x).includes(id)) return ['Ipar']; }
    for (const x of kids(me)) { if (kids(x).includes(id)) return ['Cucu']; if (mates(x).includes(id)) return ['Menantu']; }
    for (const x of mates(me)) { if (par(x).includes(id)) return ['Mertua']; if (sibs(x).includes(id)) return ['Ipar']; }
    const J = jauh(id); if (J) { const { a, b, path } = J, wanita = (x) => (fam[x] || {}).g === 'P'; if (!b) return [a === 3 ? 'Buyut' : a === 4 ? 'Canggah' : 'Leluhur']; if (!a) return [b === 3 ? 'Cicit' : 'Kerabat']; if (a === 3 && b === 1) return [wanita(path[2]) ? 'Saudara nenek' : 'Saudara kakek']; if (a === 3 && b === 2) return [wanita(path[1]) ? 'Sepupu ibu' : 'Sepupu ayah']; if (a === 3 && b === 3) return ['Sepupu dua kali']; if (a === 4 && b === 4) return ['Sepupu tiga kali']; if (a === 1 && b === 3) return ['Cucu saudara']; return ['Saudara jauh']; }
    const m = mates(id).find((x) => has(x) && !fam[x].h && jauh(x)); if (m) return [(g === 'P' ? 'Istri ' : g === 'L' ? 'Suami ' : 'Pasangan ') + fam[m].n];
    return ['Kerabat'];
  };
  return { has, par, kids, sibs, mates, rel: (id) => (relMap[id] = relMap[id] || rel(id)), jauh };
};
// Keluarga besar: menyusun semua orang sampai `up` generasi ke atas. Tiap blok menyimpan batas kiri dan kanan per baris supaya cabang tidak bertumpuk.
export const Rumpun = (S, fam, up, akar = 'me') => {
  const used = new Set(), blk = () => ({ n: [], L: {}, R: {} });
  const put = (b, id, x, row) => { used.add(id); b.n.push([id, x, row]); b.L[row] = Math.min(b.L[row] ?? x, x); b.R[row] = Math.max(b.R[row] ?? x, x); };
  const join = (a, b, dx) => { b.n.forEach(([id, x, row]) => a.n.push([id, x + dx, row])); Object.keys(b.L).forEach((r) => { a.L[r] = Math.min(a.L[r] ?? 1e9, b.L[r] + dx); a.R[r] = Math.max(a.R[r] ?? -1e9, b.R[r] + dx); }); };
  const right = (a, b) => Math.max(-1e9, ...Object.keys(b.L).filter((r) => r in a.R).map((r) => a.R[r] + 1 - b.L[r])), left = (a, b) => Math.min(1e9, ...Object.keys(b.R).filter((r) => r in a.L).map((r) => a.L[r] - 1 - b.R[r]));
  const down = (id, row) => { const b = blk(); put(b, id, 0, row); const mt = S.mates(id).filter((k) => S.has(k) && !used.has(k)); mt.forEach((k, i) => put(b, k, i + 1, row));
    const all = blk(), at = []; S.kids(id).forEach((k) => { if (used.has(k)) return; const c = down(k, row + 1), dx = at.length ? Math.max(right(all, c), at[at.length - 1] + 1) : 0; join(all, c, dx); at.push(dx); });
    if (at.length) join(b, all, (mt.length ? 0.5 : 0) - (at[0] + at[at.length - 1]) / 2); return b; };
  const rise = (id, row, side, more, co) => { const b = id === akar ? down(id, row) : blk(), at = [0]; if (id !== akar) { put(b, id, 0, row); S.mates(id).filter((k) => k !== co && S.has(k) && !used.has(k)).forEach((k, i) => put(b, k, (side === 'L' ? -1 : 1) * (i + 1), row)); }
    if (more > 0) (side === 'L' ? S.sibs(id).reverse() : S.sibs(id)).forEach((k) => { if (used.has(k)) return; const c = down(k, row), dx = side === 'L' ? left(b, c) : right(b, c); join(b, c, dx); at.push(dx); });
    const [fa, mo] = ((fam[id] && fam[id].p) || []).map((k) => (k && fam[k] && !used.has(k) ? k : '')), mid = (Math.min(...at) + Math.max(...at)) / 2; if (more < 1) return b;
    let fx = null; const G = blk(); join(G, b, 0);
    if (fa) { const c = rise(fa, row - 1, 'L', more - 1, mo); fx = Math.min(left(G, c), mo ? mid - 0.5 : mid); join(b, c, fx); }
    if (mo) { const c = rise(mo, row - 1, 'R', more - 1, fa); join(b, c, Math.max(right(b, c), fx === null ? mid : mid + 0.5)); }
    return b; };
  return rise(akar, 0, 'L', up).n;
};
