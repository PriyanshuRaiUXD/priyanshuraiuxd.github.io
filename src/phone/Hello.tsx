import { useStrip } from './parts';

/* The first screen: who, what, where. Below the words is room for the line to
   fall: the first project draws into it (see `above` in HOW.md). */
export function Hello() {
  useStrip({ line: () => [] });
  return (
    <div className="p-hello">
      <h1 className="k-h">Priyanshu Rai, UX designer</h1>
      <p className="p-hello-s">I find the question people get stuck on, and design the screen that answers it.</p>
      <p className="p-p">UX intern at ZEISS, 2024. Finishing a master’s in Siegen. Looking for a UX role in Germany: up to 20 hours a week now, full‑time from June 2027.</p>
    </div>
  );
}
