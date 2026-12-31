import { useStrip } from './parts';

/* The first screen: who, what, where. Below the words is room for the line to
   fall: the first project draws into it (see `above` in HOW.md). */
export function Hello() {
  useStrip({ line: () => [] });
  return (
    <div className="p-hello">
      <h1 className="k-h">Priyanshu Rai, UX designer</h1>
      <p className="p-hello-s">I make difficult software easy to use.</p>
      <p className="p-p">I spent six months at ZEISS on a screen for ear doctors. Now I finish my master’s in Siegen. I’m looking for a UX role in Germany: up to 20 hours a week now, full‑time from June 2027.</p>
    </div>
  );
}
