import { useEffect, useState, type ComponentType } from 'react';

/* The small drawing of a project comes as a file of its own, after the first
   screen stands. Until then its place is kept free, so nothing jumps, and the
   pen starts as soon as both are there: the file, and the golden line. */
export type Mini = ComponentType<{ done?: boolean }>;
export function later(load: () => Promise<Mini>): Mini {
  let C: Mini | null = null, asked: Promise<void> | null = null; const ask = () => (asked ??= load().then((m) => { C = m; }, () => { asked = null; }));
  return function Later({ done = true }) {
    const [, set] = useState(C !== null); useEffect(() => { if (C) return; let on = true; void ask().then(() => { if (on) set(true); }); return () => { on = false; }; }, []);
    return C ? <C done={done} /> : <span className="k-late" aria-hidden="true" />;
  };
}
