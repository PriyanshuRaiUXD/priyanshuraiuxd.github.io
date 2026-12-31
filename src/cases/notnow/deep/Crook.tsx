import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { usePhone } from '../../../phone/when';
import { calm } from '../../../ui/kit';
import { knot } from '../../tries';
import { ASSUME, SAYS, type World } from '../bench';
import MANY from '../bench.json';
import { BEFORE, LABEL, TRY } from '../app/tries';
import type { Ask, Row } from './bench.worker';
import './deep.css';

/* "What would you say as the crook?" The bench itself, a real run in front of
   the visitor: every press is five more invented half years, and every dot is
   one of them. Whoever picks a sentence sees what it brings in each try, whoever
   moves an assumption begins with fresh dots. */
/** three things can be moved. As long as nobody has touched the line every try keeps its own: 70, 70, 40 */
const MOVE = [
  { key: 'line', words: (v: number) => <>The bank’s line: <b>{v}</b></>, name: 'The bank’s line', min: 30, max: 80, start: BEFORE, unit: 1 },
  { key: 'shop', words: (v: number) => <>Of 100 who believe him: <b>{v}</b> pay a shop for him</>, name: 'Of 100 who believe him, so many pay a shop for him', min: ASSUME.shop.low * 100, max: ASSUME.shop.high * 100, start: ASSUME.shop.mid * 100, unit: 100 },
  { key: 'slow', words: (v: number) => <><b>{v}</b> believe him for months</>, name: 'Of 100 who believe him, so many believe him for months', min: ASSUME.slow.low * 100, max: ASSUME.slow.high * 100, start: ASSUME.slow.mid * 100, unit: 100 },
] as const;
type Moved = Partial<Record<(typeof MOVE)[number]['key'], number>>;
const ROWS = ['usual button', '1', '2', '3', '4'], FEW = 5, MOST = 100, FAR = 1250, middle = (key: keyof typeof MANY.middle) => Math.round(MANY.middle[key].euros[1]!), KEEPS = `Over ${MANY.seeds} half years he keeps ${middle(TRY[4].row)} of ${middle('0 today, the usual button')} euros a call.`;
const mid = (l: number[]) => { if (!l.length) return 0; const s = [...l].sort((a, b) => a - b), i = s.length >> 1; return s.length % 2 ? s[i]! : (s[i - 1]! + s[i]!) / 2; }, rise = (n: number) => ((n * 7) % 11) - 5;

/** runs beside the page. Without a worker: one half year in every quiet moment */
function useBench() {
  const [all, setAll] = useState<{ seed: number; rows: Row[] }[]>([]), round = useRef(0), next = useRef(1), w = useRef<Worker | null>(null), [busy, setBusy] = useState(0);
  const take = useCallback((r: number, seed: number, rows: Row[]) => { if (r !== round.current) return; setAll((l) => [...l.slice(-MOST + 1), { seed, rows }]); setBusy((n) => Math.max(0, n - 1)); }, []);
  useEffect(() => { try { const x = new Worker(new URL('./bench.worker.ts', import.meta.url), { type: 'module' }); x.onmessage = (e: MessageEvent<{ round: number; seed: number; rows: Row[] }>) => take(e.data.round, e.data.seed, e.data.rows); x.onerror = () => { w.current = null; }; w.current = x; } catch { w.current = null; } return () => { w.current?.terminate(); w.current = null; }; }, [take]);
  const more = useCallback((moved: Moved, fresh?: boolean) => {
    if (fresh) { round.current++; next.current = 1; setAll([]); } const own = Object.fromEntries(MOVE.filter((m) => moved[m.key] !== undefined).map((m) => [m.key, moved[m.key]! / m.unit])) as Partial<World> & { line?: number }, asks: Ask[] = Array.from({ length: FEW }, () => ({ round: round.current, seed: next.current++, own })); setBusy((n) => (fresh ? 0 : n) + FEW);
    if (w.current) asks.forEach((a) => w.current!.postMessage(a));
    else void (async () => { const { run } = await import('../bench'); for (const a of asks) { await calm(); const r = run({ seed: a.seed, ...a.own }); take(a.round, a.seed, [r.now, ...r.tries].map((t) => ({ best: t.best, euros: t.euros, people: t.people, trouble: t.lost + t.stuck, all: t.all.map((x) => [x.euros, x.people] as const) }))); } })();
  }, [take]);
  return { all, more, busy: busy > 0 };
}

export default function Crook() {
  const phone = usePhone(), { all, more, busy } = useBench(), [say, setSay] = useState<number | null>(null), [moved, setMoved] = useState<Moved>({}), wait = useRef(0), own = useRef(moved); own.current = moved;
  useEffect(() => { more({}); }, [more]);
  const move = (key: keyof Moved, v: number) => { const m = { ...own.current, [key]: v }; setMoved(m); window.clearTimeout(wait.current); wait.current = window.setTimeout(() => more(m, true), 260); }; useEffect(() => () => window.clearTimeout(wait.current), []);
  const rows = useMemo(() => ROWS.map((_, r) => { const l = all.map(({ seed, rows }) => { const t = rows[r]!, x = say === null ? [t.euros, t.people] : t.all[say]!; return { seed, euros: x[0]!, people: x[1]!, trouble: t.trouble }; }); return { l, euros: mid(l.map((d) => d.euros)), people: mid(l.map((d) => d.people)), trouble: mid(l.map((d) => d.trouble)) }; }), [all, say]), none = !Object.keys(moved).length;
  const best = useMemo(() => { const n = new Map<number, number>(); all.forEach(({ rows }) => n.set(rows[4]!.best, (n.get(rows[4]!.best) ?? 0) + 1)); return [...n].sort((a, b) => b[1] - a[1])[0]?.[0]; }, [all]), H = phone ? 72 : 62;
  return (
    <section id="crook" data-part="The crook" className="nnd nnd-crook">
      <div className="nnd-say"><p>You know the app. Pick a sentence.</p>
        <div role="group" aria-label="What you say">{SAYS.map(({ say: words }, i) => <button key={words} type="button" aria-pressed={say === i} data-best={say === null && best === i ? '' : undefined} onClick={() => setSay(say === i ? null : i)}>{words[0] === '(' ? words : `“${words}”`}</button>)}</div></div>
      <div className="nnd-bench">
        <p className="nnd-heads" aria-hidden="true"><span className="nnd-axis">{(phone ? [0, 1000] : [0, 500, 1000]).map((n) => <i key={n} style={{ left: `${(n / FAR) * 100}%` }}>{n.toLocaleString('en-GB')}</i>)}</span><b>euros a call</b><span>of 100 people pay</span><span>of 1,000 honest payments, lost or stuck</span></p>
        <ol style={{ '--h': `${H}px` } as CSSProperties}>{rows.map((r, i) => <li key={ROWS[i]} aria-label={`${i ? `Try ${i}` : 'The usual button'}: ${Math.round(r.euros)} euros a call, ${r.people.toFixed(1)} of 100 people pay, ${r.trouble.toFixed(1)} of 1,000 honest payments lost or stuck`}>
          <svg className="nnd-knot" width="60" height={H} viewBox={`-30 ${-H / 2} 60 ${H}`} aria-hidden="true"><g transform="rotate(90)">{(i > 0 && i < 4 ? knot(H + 1, 1) : [`M${-H / 2 - 0.5} 0H${H / 2 + 0.5}`]).map((d) => <path key={d} d={d} />)}</g></svg>
          <b className="nnd-no" data-word={i ? undefined : ''}>{ROWS[i]}</b>
          <div className="nnd-dots" aria-hidden="true">{r.l.map((d) => <i key={d.seed} style={{ left: `${Math.min(100, (d.euros / FAR) * 100)}%`, transform: `translateY(${rise(d.seed) * 2.2}px)` }} />)}{r.l.length > 0 && <u style={{ left: `${Math.min(100, (r.euros / FAR) * 100)}%` }} />}</div>
          <strong className="k-h">{r.l.length ? Math.round(r.euros) : ''}</strong><span>{r.l.length ? r.people.toFixed(1) : ''}</span><span>{r.l.length ? r.trouble.toFixed(1) : ''}</span></li>)}</ol>
        <p className="nnd-again"><button type="button" className="k-btn" data-quiet="" aria-busy={busy} onClick={() => more(moved)}>Run it again</button><span>Every dot is half a year.</span></p>
      </div>
      <div className="nnd-moves">{MOVE.map((m) => { const v = moved[m.key] ?? m.start; return <label key={m.key}><span>{m.words(v)}</span><input type="range" min={m.min} max={m.max} step={5} value={v} aria-label={m.name} style={{ '--f': `${((v - m.min) / (m.max - m.min)) * 100}%` } as CSSProperties} onChange={(e) => move(m.key, +e.target.value)} /></label>; })}</div>
      <div className="nnd-t nnd-found"><p>{none && <>{KEEPS} </>}His best way now is mostly the shop. Goods don’t hang on a string.</p><p>{LABEL}. Nobody has tried it yet.</p><p>The first test: five people sell a bicycle and want to pay a stranger with that money. If two of them think the app is broken, the words are wrong.</p></div>
      <p className="k-hide" role="status">{!busy && all.length ? `${all.length} half years. Try 4: ${Math.round(rows[4]!.euros)} euros a call, the usual button: ${Math.round(rows[0]!.euros)}.` : ''}</p>
    </section>
  );
}
