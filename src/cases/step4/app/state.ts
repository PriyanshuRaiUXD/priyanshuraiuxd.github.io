import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { calmMotion } from '../../../ui/kit';
import { ANS, ANSWERS, due, KINDS, MEND, NOW, num, row, SLOT, outlook, span, spoken, total, WEEKS, YOURS, type Ans } from './data';

/* One state for both devices: what is pressed at the machine is seen at the
   maker, and the other way round. A visitor moves it with the actions below, the
   page moves it with go(). Everything else on the screens is worked out from it. */
export const WAY = ['step4-1-letter', 'step4-2-arrived', 'step4-3-chosen', 'step4-4-signed', 'step4-5-answer', 'step4-6-how'] as const;
export type Moment = (typeof WAY)[number];
export type Side = 'panel' | 'desk';
/** what can go wrong with the line to the maker, in the table or at the signature. It can't happen on the way: the words stand in PartsPage.tsx. Without words it is loading */
export interface Fault { at: 'table' | 'sign'; text?: string; button?: string; then?: Partial<State> }
/** one answer in the making, for one kind of machine */
export interface Work { answer: Ans | null; slot: number; mend: number; reason: string; signed: number | null }
export interface State {
  letter: 'open' | 'sent' | 'kept'; side: Side; view: 'now' | 'lines' | 'how';
  kind: number; week: number; step: number; machine: number | null; cust: string | null; asked: string[]; work: Work[];
  /** when the letter left (the arrival runs on this clock), and when the answer turned up at the machine */ left: number; told: number;
  miss: 'answer' | 'reason' | null; fault: Fault | null;
  /** what a screen reader hears, and where the keyboard goes next */ say: string; focus: 'answers' | 'panel' | null;
  /** what the visitor decided for themselves: the way comes back to it */ own: { letter?: 'sent' | 'kept'; answer?: Ans };
  /** they have pressed something beside the way: the page may stop leading */ free: boolean;
}
const work = (k: number): Work => ({ answer: KINDS[k]!.signed?.answer ?? null, slot: SLOT.start, mend: MEND.start, reason: ANSWERS[k]!.leave[2]!, signed: KINDS[k]!.signed?.week ?? null });
const fresh = (): State => ({ letter: 'open', side: 'panel', view: 'now', kind: 0, week: NOW, step: KINDS[0]!.ask, machine: null, cust: null, asked: [], work: KINDS.map((_, k) => work(k)), left: 0, told: 0, miss: null, fault: null, say: '', focus: null, own: {}, free: false });

let s = fresh(), later = 0; const subs = new Set<() => void>(), sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const now = () => s;
export const set = (p: Partial<State>) => { s = { ...s, ...p }; subs.forEach((f) => f()); };
export const useStep4 = () => useSyncExternalStore(sub, now, now);
export const again = () => { clearTimeout(later); s = fresh(); set({}); };
const wait = (ms: number, f: () => void) => { clearTimeout(later); later = window.setTimeout(f, ms); };
export const edit = (p: Partial<Work>, k = s.kind) => s.work.map((w, i) => (i === k ? { ...w, ...p } : w));
const clean = { machine: null, cust: null, miss: null, fault: null, focus: null };

/** where the story is */
export const moment = (q: State): Moment => WAY[q.letter === 'open' ? 0 : !q.work[0]!.signed ? (q.work[0]!.answer ? 2 : 1) : q.side === 'desk' ? 3 : q.view === 'how' ? 5 : 4]!;
/** the page leads: to a moment, with its movement. `jump` = already there */
export function go(name: string, jump = false) {
  const i = WAY.indexOf(name as Moment); if (i < 0 || moment(s) === name) return; clearTimeout(later);
  const from = s.letter, w = i < 2 ? null : (s.own.answer ?? 'slot'), t = performance.now();
  set({ ...clean, kind: 0, week: NOW, step: KINDS[0]!.ask, view: i === 5 ? 'how' : 'now', side: i === 0 || i > 3 ? 'panel' : 'desk', letter: i ? (s.own.letter ?? 'sent') : 'open', work: edit({ answer: w, signed: i > 2 ? NOW : null }, 0), left: i === 1 && from === 'open' && !jump ? t : 0, told: i > 3 ? s.told || (jump ? 1 : t) : 0 });
}

/* ── the visitor ──────────────────────────────────────────────────────────── */
/** pressed with the keyboard: then the focus follows the story, too */
export const byKey = (e: { detail: number }) => e.detail === 0;
export function send(key: boolean) { clearTimeout(later); set({ ...clean, letter: 'sent', view: 'now', side: 'desk', left: performance.now(), own: { ...s.own, letter: 'sent' }, focus: key ? 'answers' : null, say: 'Sent. The letter is on its way to the maker.' }); }
export function keep(key: boolean) { set({ letter: 'kept', view: 'now', left: 0, own: { ...s.own, letter: 'kept' }, say: 'It stays here. You can still send it until Sunday.' }); wait(1200, () => set({ side: 'desk', focus: key ? 'answers' : null })); }
export const show = (view: State['view'], say = '') => set({ view, say });
export const turnTo = (side: Side) => { clearTimeout(later); set({ side, left: 0, told: s.work[0]!.signed ? s.told || performance.now() : 0 }); };

/** something beside the way, and what it shows now in one sentence */
const beside = (p: Partial<State>) => { clearTimeout(later); set({ ...clean, left: 0, free: true, ...p }); const k = KINDS[s.kind]!; if (p.say === undefined) set({ say: `${k.name}, week ${s.week}. Step ${s.step}, ${s.step === k.ask ? k.fault : k.steps[s.step - 1]}: ${num(total(s.kind, s.week, s.step, mine(s)))} stops.` }); };
export const pickKind = (kind: number) => beside({ kind, step: KINDS[kind]!.ask });
export const pickWeek = (week: number) => { if (WEEKS.includes(week)) beside({ week }); };
export const pickStep = (step: number) => beside({ step });
export const pickMachine = (machine: number | null) => beside({ machine, say: '' });
export const pickCust = (cust: string | null) => beside({ cust, say: cust ? ofCust(s, cust) : '' });
export const ask = () => { const c = KINDS[s.kind]!.machines[s.machine!]![0]!, id = `${s.kind}${c}`; set({ asked: [...s.asked, id], free: true, say: `Asked. Customer ${c} reads it on Monday.` }); };

/** seconds a week before and after an answer */
export const twice = (q: State): [number, number] => { const k = KINDS[q.kind]!, w = q.work[q.kind]!, n = total(q.kind, q.week, k.ask, mine(q)), sec = k.sec[k.ask - 1]!, [a, b] = w.answer ? outlook(w.answer, n, sec, w.answer === 'slot' ? w.slot : w.mend) : [n, sec]; return [n * sec, a * b]; };
const verdict = () => { const w = s.work[s.kind]!, [a, b] = twice(s); return `${ANSWERS[s.kind]![w.answer!][0]}. ${a === b ? `It stays at ${spoken(a)} a week.` : `${spoken(b)} a week instead of ${spoken(a)}.`}`; };
export function choose(answer: Ans) { clearTimeout(later); if (s.work[s.kind]!.signed) return; set({ work: edit({ answer }), left: 0, miss: null, fault: null, own: s.kind ? s.own : { ...s.own, answer } }); set({ say: verdict() }); }
/** the engineer's own estimate, one step up or down. Returns the sentence if there is no further step */
export function guess(d: 1 | -1): string | null {
  const w = s.work[s.kind]!, k = KINDS[s.kind]!; if (w.signed) return null;
  if (w.answer === 'slot') { const v = w.slot + (w.slot + d > 20 ? 5 * d : d); if (v < SLOT.low) return 'Below 5 seconds is hardly possible by hand.'; if (v > Math.min(SLOT.high, k.sec[k.ask - 1]! - 1)) return `${k.sec[k.ask - 1]} seconds is what it takes now.`; set({ work: edit({ slot: v }), free: true }); }
  else { const v = MEND.choices[MEND.choices.indexOf(w.mend) + d]; if (!v) return d < 0 ? 'Fewer than 1 of 20 is hard to promise.' : 'If more than half stay, choose another answer.'; set({ work: edit({ mend: v }), free: true }); }
  set({ say: verdict() }); return null;
}
export const write = (reason: string) => set({ work: edit({ reason }), miss: null, free: true });
export function sign(key: boolean) {
  const w = s.work[s.kind]!; clearTimeout(later);
  if (!w.answer) return set({ miss: 'answer', focus: 'answers', left: 0, say: 'Choose an answer first.' });
  if (w.answer === 'leave' && !w.reason.trim()) return set({ miss: 'reason', focus: 'answers', say: 'The factories need a reason.' });
  set({ work: edit({ signed: NOW }), miss: null, fault: null, say: `Signed. The machines say it ${w.answer === 'leave' ? 'this week' : `from week ${due(w.answer, s.kind)}`}.` });
  if (s.kind === YOURS.kind) wait(calmMotion() ? 600 : 1200, () => set({ side: 'panel', view: 'now', told: performance.now(), focus: key ? 'panel' : null }));
}
export const undo = () => { clearTimeout(later); set({ work: edit({ signed: null }), told: s.kind ? s.told : 0, view: 'now', free: true, focus: 'answers', say: 'Taken back. The machines say nothing new.' }); };

/* ── what follows from it ─────────────────────────────────────────────────── */
/** the visitor's own letter: 1 = it is there, null = it isn't */
export const mine = (q: State): number | null => (q.letter === 'sent' ? 1 : null);
export const ofMachine = (q: State, i: number) => { const k = KINDS[q.kind]!, v = row(q.kind, q.week, q.step, mine(q))[i]!, sec = q.step === k.ask ? k.secEach[i]! : k.sec[q.step - 1]!, m = k.machines[i]!; return v === null ? `${m}: its letter stayed in the factory.` : v ? `${m}: ${v} ${v > 1 ? 'stops' : 'stop'}, ${sec}\u00a0s${v > 1 ? '\u00a0each' : ''}, ${span(v * sec)}` : `${m}: no stop at step ${q.step}`; };
export function ofCust(q: State, c: string) {
  const k = KINDS[q.kind]!, v = row(q.kind, q.week, q.step, mine(q)); let n = 0, m = 0, t = 0;
  k.machines.forEach((x, i) => { if (x[0] === c && v[i] !== null) { m++; n += v[i]!; t += v[i]! * (q.step === k.ask ? k.secEach[i]! : k.sec[q.step - 1]!); } });
  return `${m} ${m > 1 ? 'machines' : 'machine'} at customer ${c}: ${n} stops, ${span(t)}`;
}
/** what the machine will say, in its own words: headline, second line */
export function says(kind: number, w: Work): [string, string?] | null { if (!w.answer) return null; const k = KINDS[kind]!; return w.answer === 'leave' ? [`Step ${k.ask} stays as it is.`, w.reason.trim()] : [ANSWERS[kind]![w.answer][2]]; }
export { ANS };

/* ── time ─────────────────────────────────────────────────────────────────── */
/** the arrival, in milliseconds from "Send it": the blocks are at the bar, the bar stands, block 1, 2, 3, nothing moves until, over */
export const ARRIVAL = [900, 1300, 1450, 1600, 1750, 2750, 3100];
/** which part of a clock is running: 0 before the first cut, cuts.length when it is over */
export function usePhase(t0: number, cuts = ARRIVAL): number {
  const [, tick] = useState(0), n = cuts.length, still = calmMotion(), t = performance.now() - t0, p = !t0 ? n : still ? (t < 1000 ? n - 2 : n) : cuts.filter((c) => t >= c - 4).length;
  useEffect(() => { if (p >= n) return; const id = window.setTimeout(() => tick((k) => k + 1), Math.max(8, still ? 1000 - t : cuts[p]! - t)); return () => clearTimeout(id); });
  return p;
}
/** a number that runs to its new value */
export function useRun(v: number, ms = 300, on = true): number {
  const [x, setX] = useState(v), at = useRef(v); at.current = x;
  useEffect(() => { if (at.current === v) return; if (!on || calmMotion()) { setX(v); return; } const a = at.current, t0 = performance.now(); let id = 0; const f = (t: number) => { const u = Math.min(1, Math.max(0, (t - t0) / ms)), e = 1 - (1 - u) ** 3; setX(a + (v - a) * e); if (u < 1) id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); return () => cancelAnimationFrame(id); }, [v, ms, on]);
  return x;
}
/** joins one device to the page */
export function useWay(at?: string, onAt?: (name: string) => void) {
  const q = useStep4(), name = moment(q), first = useRef(true), last = useRef(name), tell = useRef(onAt); tell.current = onAt;
  useEffect(() => { if (at) go(at, first.current); first.current = false; }, [at]);
  useEffect(() => { if (name === last.current) return; last.current = name; if (name !== at) tell.current?.(name); }, [name, at]);
  return q;
}
