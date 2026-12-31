'use client';
/** M23: ke halaman sebelumnya di situs ini. Yang datang dari luar dibawa ke halaman depan. */
export default function Kembali({ depan = '/', label }: { depan?: string; label: string }) {
  return <button type="button" onClick={() => { let dalam = false; try { dalam = !!document.referrer && new URL(document.referrer).host.endsWith(new URL(depan, location.href).host); } catch {} if (history.state?.hal || (dalam && history.length > 1)) history.back(); else location.href = depan; }}><svg aria-hidden="true" className="chev" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 3L5 8l5 5" /></svg><span>{label}</span></button>;
}
