import { useEffect, useState } from 'react';

/* S. Reimann, 19, for his card and for the oval. The same head twice. */
interface Plate { w: number; h: number; cover: string; d: string[] }
let asked: Promise<Plate> | undefined, there: Plate | undefined;
const load = () => (asked ??= fetch('/board/plates/notnow-silas.json').then((r) => r.json() as Promise<Plate>).then((p) => (there = p), (e) => { asked = undefined; throw e; }));
export function Silas() {
  const [p, set] = useState(there); useEffect(() => { let on = true; load().then((x) => { if (on) set(x); }).catch(() => {}); return () => { on = false; }; }, []);
  return <svg viewBox="0 6 120 134" preserveAspectRatio="xMidYMin meet" aria-hidden="true">{p && <><path d={p.cover} fill="#fffaf6" stroke="none" />{p.d.map((d, i) => <path key={i} d={d} strokeWidth={[0.7, 0.95, 1.4, 2][i]} />)}</>}</svg>;
}
