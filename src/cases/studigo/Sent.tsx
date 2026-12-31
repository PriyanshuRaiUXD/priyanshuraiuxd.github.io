import { useEffect, useRef, useState } from 'react';
import { keep, kept, useKept } from '../../ui/kit';
import './sent.css';

/* The quiet line in the top row of the window: "Your form: sent 3 minutes ago.
   No news." It starts when the visitor sends the form (on the board or on the
   page of the project) and stays for the whole visit. Mount it once in the
   host; a second one stays silent by itself.
   studigo.sent = when (ms), studigo.told = the last news the visitor has seen in
   the opened box. The line says the same and never less. */
export const SENT = 'studigo.sent', TOLD = 'studigo.told';
const NEWS = ['arrived.', 'one page is missing.', 'arrived.', 'decided.'];
/** 1 arrived, 2 a page is missing, 3 the page is there, 4 decided. It only goes on, never back */
export const tell = (n: number) => { if (n > (kept<number>(TOLD) ?? 0)) keep(TOLD, n); };
/** the first sending counts */
export const send = () => { if (kept<number>(SENT) === undefined) keep(SENT, Date.now()); };
export function ago(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000)), n = (v: number, w: string) => `${v} ${w}${v === 1 ? '' : 's'} ago`;
  return s < 5 ? 'a moment ago' : s < 60 ? n(s, 'second') : s < 3600 ? n(Math.floor(s / 60), 'minute') : n(Math.floor(s / 3600), 'hour');
}
/** "3 minutes ago", counted on by itself; null = nothing was sent */
export function useAgo(): string | null {
  const at = useKept<number>(SENT), [, tick] = useState(0);
  useEffect(() => { if (at === undefined) return; const id = window.setInterval(() => tick((v) => v + 1), Date.now() - at < 60_000 ? 1000 : 5000); return () => window.clearInterval(id); });
  return at === undefined ? null : ago(Date.now() - at);
}
/** a stage that tells the news itself hides the line while it is on screen. Two stages may touch: the line comes back when both have gone */
let quiet = 0;
export const useHush = (on: boolean) => { useEffect(() => { if (!on) return; const d = document.documentElement.dataset; quiet++; d.hush = ''; return () => { if (!--quiet) delete d.hush; }; }, [on]); };

const all: symbol[] = [];
export function Sent({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const me = useRef(Symbol('sent')), t = useAgo(), done = useKept<number>(TOLD), [mine, set] = useState(false);
  useEffect(() => { const id = me.current, look = () => set(all[0] === id); all.push(id); look(); window.addEventListener('pr:sent', look); return () => { all.splice(all.indexOf(id), 1); window.removeEventListener('pr:sent', look); window.dispatchEvent(new Event('pr:sent')); }; }, []);
  if (!mine || !t) return null;
  return <p className="sg-sent" data-tone={tone} data-done={done ? '' : undefined} aria-live="off"><b>Your form: </b>{done ? NEWS[done - 1] : <>sent {t.replace(/ seconds?/, ' sec').replace(/ minutes?/, ' min')}. <span>No news.</span></>}</p>;
}
