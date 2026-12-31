import { useEffect, useRef, useSyncExternalStore } from 'react';
import { calmMotion } from '../../../ui/kit';
import { date, days, DESKS, done, NAMES, PROJECTS, promised, pull, rows, say, stops, team, weekday, word, type Desk, type Desks, type Rules, type Stop } from './data';
import { B, CHOICE, lastOf, lived, named, ROWS, say as told, say4, SPAN, TRIES, type Lived, type Part, type Version, type Work } from './tries';

/* One plan, seen on two devices, and one for each try. A state is never changed, every press makes a new one: that is why "Take it back" is one line.
   What an open question asks for is already in `desks`; whoever says no gets the old order back. */
export type Said = 'asked' | 'yes' | 'no' | 'none';
export interface Ask { p: string; who: string[]; said: Record<string, Said>; old: Desks; want: Desks; /** answered on a phone by the visitor, all others answer by themselves */ mine: string[]; hand: boolean; /** the project that was written into the gap */ waits?: string; why?: string }
export type Card = 'ask' | 'days' | 'why' | 'thanks' | 'week' | 'away';
/** what a person has to do, what became of it, and the day on which the last one was done with Orion */
export interface Weeks { desk: Record<string, Part[]>; work: Record<string, Work>; came: number }
export interface State {
  v: Version; /** one of the four tries on its stage, otherwise the whole tool */ stage: boolean; /** the moment of the try, tries.ts */ t: string;
  desks: Desks; rules: Rules; /** promised days, or the new ones a lead has written */ day: Record<string, number>;
  /** the chosen project, its desks from top to bottom, and at which stop its line is held */ pick: string; rows: string[]; pull: number;
  asks: Record<string, Ask>; /** what came of the last question of a project */ res: Record<string, Ask>; /** try 4: the tool has named another date for it */ told: Record<string, true>; /** this one waits, its lead has written it */ waits: string;
  /** whose phone is up, and what is on it */ who: string | null; card: Card; draft: number | null;
  clock: string; /** days that are over and deleted */ from: number; sent: boolean; note: string; table: boolean; far: boolean; cut: boolean; failed: boolean;
  /** the weeks that pass: how far they are, where they end, and the date the tool had said */ w: Weeks | null; d: number; end: number; said: number;
  /** "Again": so many runs have begun, so many have moved the number */ runs: number; num: number; /** shown by scrolling: faster */ quick: boolean; choice: '' | 'a' | 'b';
}
const without = <T,>(o: Record<string, T>, k: string) => { const { [k]: _, ...rest } = o; return rest; };
const last = (desks: Desks, p: string): Desks => Object.fromEntries(Object.entries(desks).map(([w, l]) => [w, [...l.filter((x) => x[0] !== p), ...l.filter((x) => x[0] === p)]]));
const ZERO: State = { v: 4, stage: false, t: '', desks: DESKS, rules: {}, day: Object.fromEntries(NAMES.map((p) => [p, promised(p)])), pick: 'Orion', rows: ROWS[2], pull: 0, asks: {}, res: {}, told: {}, waits: '', who: null, card: 'week', draft: null, clock: 'Monday, 8:00', from: 0, sent: false, note: '', table: false, far: false, cut: false, failed: false, w: null, d: 0, end: 0, said: 0, runs: 0, num: 0, quick: false, choice: '' };

/* ── reading ───────────────────────────────────────────────────────────── */
const seen = new WeakMap<State, { stops: Stop[]; hurts?: string }>();
/** how far the line of the chosen project can be pulled: to the earliest day that costs nobody a promise, or to its own promised day if only that is left */
export function reach(S: State) {
  const had = seen.get(S); if (had) return had;
  const all = stops(S.desks, S.pick, S.rules, (q) => S.day[q]!), P = S.day[S.pick]!, bad = (x?: Stop) => !!x && !!Object.keys(x[3]).length; let i = 0;
  while (all[i + 1] && !bad(all[i + 1])) i++;
  let next: Stop | undefined = all[i + 1]; if (all[i]![0] > P) { const j = all.findIndex((x) => x[0] <= P); if (j > i) { i = j; next = undefined; } }
  const r = { stops: all.slice(0, i + 1), hurts: next && Object.keys(next[3])[0] }; seen.set(S, r); return r;
}
export const shown = (S: State, i = S.pull) => (i ? pull(S.desks, S.pick, reach(S).stops[i]![0], S.rules).desks : S.desks);
export const lateOnes = (S: State, e = done(shown(S), S.rules)) => NAMES.filter((p) => e[p]! > S.day[p]!);
export const openIn = (a?: Ask) => (a ? a.who.filter((w) => a.said[w] === 'asked') : []);
export const askOf = (S: State, who: string) => Object.values(S.asks).find((a) => a.said[who] === 'asked');
/** what the tool of try 4 has learned about its own dates */ export const NUMBER = B.tool.number;
const nows = new WeakMap<Desks, Record<string, number>>(), now = (S: State) => { let e = Object.keys(S.rules).length ? undefined : nows.get(S.desks); if (!e) { e = done(S.desks, S.rules); nows.set(S.desks, e); } return e; };
/** THE DATE A PROJECT GETS, if the plan is done with it on day `e`. The plan itself, and in try 4, as soon as the plan is late, the plan and the number of the tool. The one place where the two meet */
export const dateOf = (S: State, p: string, e: number) => (S.v === 4 && (S.told[p] || e > S.day[p]! || now(S)[p]! > S.day[p]! || S.day[p]! > promised(p)) ? named(e, NUMBER, S.from) : e);
/** try 4 while it learns: its number, the last ten dates, and the day of the line. It moves by half days and rests on a whole one */
export const learned = (S: State) => { const m = S.num ? B.learns[S.num - 1]![3] : 0; return { ticks: B.learns.slice(Math.max(0, S.num - 10), S.num).map((x) => x[2]), said: 15 + Math.round(m), line: 15 + (S.num === B.learns.length ? Math.round(m) : m) }; };
/** one row on the stage, on the day that is shown */
export const life = (S: State, who: string): Lived | null => (S.w ? lived(S.w.desk[who]!, S.w.work[who]!, S.d) : null);
/** who gets days to spare if this project waits. Nobody, if it makes another one later */
const helped = (S: State, p: string) => { const a = done(S.desks, S.rules), b = done(last(S.desks, p), S.rules); return NAMES.some((q) => q !== p && b[q]! > a[q]!) ? [] : NAMES.filter((q) => b[q]! < a[q]!); };

/* ── the weeks ─────────────────────────────────────────────────────────── */
let bench: typeof import('./bench') | undefined, MID: import('./bench').World;
/** the bench itself: "Again" and every order a hand has made are counted live, with the same dice */
export const load = () => import('./bench').then((m) => { bench = m; MID = Object.fromEntries(Object.entries(m.ASSUME).map(([k, v]) => [k, v.mid])) as typeof MID; });
const lives = (seed: number, desk: Weeks['desk'], told?: string): Weeks | null => { if (!bench) return null; const x = bench.future(seed, MID, { x: { desks: desk, told } }); return { desk, work: x.work.x!, came: x.ends.x!.Orion! }; };
function weeks(S: State): Weeks | null {
  const k = S.v === 1 ? 1 : [2, 3].find((n) => S.rows.every((w) => String(B.desks[n]![w]) === String(S.desks[w])));
  return k ? { desk: B.desks[k]!, work: B.work[k]!, came: B.came[k]! } : lives(B.future, S.desks);
}
/** the three tasks change hands, or everybody works as agreed: and then five weeks pass */
export const pass: Press = (S) => { const w = weeks(S), said = S.v === 1 ? B.said[1]! : S.v === 4 ? learned(S).said : S.said; return w ? { ...S, w, said, end: Math.max(w.came, said), d: Math.max(w.came, said), t: S.v === 4 ? 'holds' : 'breaks' } : S; };
const run = (k: number) => (S: State): State => ({ ...S, t: 'learns', runs: k, num: k, w: lives(k, S.desks, S.waits), d: SPAN, end: SPAN });
export const again: Press = (S) => run(Math.min(B.learns.length, S.runs + 1))(S);
export const answer = (choice: 'a' | 'b'): Press => (S) => ({ ...S, choice, t: 'race' });

/* ── the presses ───────────────────────────────────────────────────────── */
export type Press = (S: State) => State;
export const choose = (p: string): Press => (S) => ({ ...S, pick: p, rows: rows(S.desks, p, S.rules), pull: 0, who: null, draft: null, failed: false, table: false, note: '' });
export const hold = (i: number): Press => (S) => { const k = Math.max(0, Math.min(reach(S).stops.length - 1, i)); return k === S.pull ? S : { ...S, pull: k, res: without(S.res, S.pick), failed: false, note: '' }; };
export const furthest: Press = (S) => hold(99)(S);
export const send = (hand: boolean, waits?: string): Press => (S) => {
  const st = reach(S).stops[S.pull]!; if (!S.pull) return S; if (S.cut) return { ...S, cut: false, failed: true };
  const p = S.pick, who = st[1], mine = waits || S.stage ? [] : [who.includes('Sofia') ? 'Sofia' : who.at(-1)!];
  return { ...S, desks: shown(S), pull: 0, failed: false, waits: S.waits === p ? '' : S.waits, told: now(S)[p]! > S.day[p]! ? { ...S.told, [p]: true } : S.told, asks: { ...S.asks, [p]: { p, who, said: Object.fromEntries(who.map((w) => [w, 'asked' as Said])), old: S.desks, want: shown(S), mine, hand, waits } }, who: mine[0] ?? null, card: 'ask', draft: null };
};
/** the project goes back to its old place on this desk, whatever else has changed there */
const back = (now: Desk, old: Desk, p: string) => { const l = now.filter((x) => x[0] !== p); l.splice(old.findIndex((x) => x[0] === p), 0, now.find((x) => x[0] === p)!); return l; };
export const reply = (who: string, said: Said, more: { before?: number; why?: string } = {}): Press => (S) => {
  const a = askOf(S, who); if (!a) return S; const b: Ask = { ...a, said: { ...a.said, [who]: said }, why: more.why ?? a.why }, yes = said === 'yes', r = S.rules[who];
  const next: State = { ...S, desks: yes ? S.desks : { ...S.desks, [who]: back(S.desks[who]!, a.old[who]!, a.p) }, rules: more.before && more.before > S.from + 1 ? { ...S.rules, [who]: { ...r, before: { ...r?.before, [a.p]: more.before } } } : S.rules, who: S.who === who ? null : S.who, draft: null };
  return openIn(b).length ? { ...next, asks: { ...S.asks, [a.p]: b } } : { ...next, asks: without(S.asks, a.p), res: { ...S.res, [a.p]: b }, ...(S.stage ? { said: done(next.desks)[a.p]!, t: S.v === 2 ? 'agreed' : 'written' } : {}) };
};
/** until noon an answer can be changed */
export const change = (who: string): Press => (S) => { const a = Object.values(S.res).find((x) => x.who.includes(who)); if (!a) return S; const r = S.rules[who]; return { ...S, desks: { ...S.desks, [who]: a.want[who]! }, rules: { ...S.rules, [who]: { ...r, before: without(r?.before ?? {}, a.p) } }, res: without(S.res, a.p), asks: { ...S.asks, [a.p]: { ...a, said: { ...a.said, [who]: 'asked' }, mine: [who] } }, who, card: 'ask', draft: null }; };
export const takeBack: Press = (S) => { const a = S.asks[S.pick]; if (!a) return S; const T: State = { ...S, desks: { ...S.desks, ...Object.fromEntries(a.who.map((w) => [w, a.old[w]!])) }, asks: without(S.asks, a.p), told: without(S.told, a.p), who: null }; return furthest(T); };
export const noon: Press = (S) => ({ ...Object.values(S.asks).flatMap(openIn).reduce((T, w) => reply(w, 'none')(T), S), clock: 'Monday, 12:00', who: null });
export const askAgain: Press = (S) => send(true)(furthest({ ...S, res: without(S.res, S.pick) }));
export const thursday: Press = (S) => ({ ...S, sent: true, clock: 'Thursday, 12:00' });
const newDay = (S: State, p: string, k: number): State => { const T = { ...S, day: { ...S.day, [p]: k } }; return { ...T, note: `${p} has a new date: ${date(dateOf(T, p, k))}, written by ${S.sent ? 'Dr. Voss' : PROJECTS[p]![1]}.` }; };
/** the lead writes a later date under the own project. Nobody is asked, nobody has to change anything */
export const take: Press = (S) => { const p = S.pick, T = newDay(S, p, done(S.desks, S.rules)[p]!); return { ...T, res: { ...S.res, [p]: { p, who: [], said: {}, old: S.desks, want: S.desks, mine: [], hand: true, waits: p, why: T.note } } }; };
/** Monday's sentence: this project goes to the end on all its desks, its lead has written it */
export const wait: Press = (S) => { const p = S.pick, desks = last(S.desks, p), T = newDay({ ...S, desks, pull: 0 }, p, done(desks, S.rules)[p]!); return { ...T, waits: p, note: '', said: T.day[p]!, t: S.stage ? 'written' : '' }; };
/** a name is written into the gap */
export const write = (q: string): Press => (S) => {
  if (!S.pull) return wait(S); const p = S.pick, e = done(shown(S), S.rules); if (q !== p) { const T = newDay(S, q, e[q]!); return Object.keys(reach(S).stops[S.pull]![3]).length > 1 ? T : { ...send(true, q)({ ...T, day: S.day }), day: T.day, note: T.note }; }
  return take({ ...S, pull: 0 });
};
export const after = (S: State) => { const l = lateOnes(S).filter((p) => p !== S.pick && !S.asks[p]); return l.find((p) => !S.res[p]) ?? l[0]; };
export const next: Press = (S) => { const p = after(S); return p ? choose(p)(S) : S; };
/* the phones on Friday: everybody orders their own desk */
const own = (S: State, T: Partial<State>): State => ({ ...S, ...T, far: true, pull: 0, note: '' });
export const order = (who: string, l: Desk): Press => (S) => own(S, { desks: { ...S.desks, [who]: l } });
export const longer = (who: string, p: string, d: number): Press => (S) => order(who, S.desks[who]!.map((x) => (x[0] === p ? [p, Math.max(1, Math.min(20, x[1] + d))] : x)))(S);
export const notBefore = (who: string, p: string, k: number): Press => (S) => own(S, { rules: { ...S.rules, [who]: { ...S.rules[who], before: k ? { ...S.rules[who]?.before, [p]: k } : without(S.rules[who]?.before ?? {}, p) } } });
export const away = (who: string, range?: [number, number]): Press => (S) => own(S, { rules: { ...S.rules, [who]: { ...S.rules[who], away: range } } });
export const phone = (who: string | null): Press => (S) => { const a = who && askOf(S, who); return { ...S, who, draft: null, card: a ? 'ask' : who && Object.values(S.res).some((x) => x.who.includes(who)) && S.clock === ZERO.clock ? 'thanks' : 'week', asks: a ? { ...S.asks, [a.p]: { ...a, mine: [...a.mine, who] } } : S.asks }; };
export const card = (c: Card, draft: number | null = null): Press => (S) => ({ ...S, card: c, draft });
/** the first five days of every desk are gone, for good. The tool keeps its number and its ten marks */
export const nextMonday: Press = (S) => { const from = S.from + 5, desks: Desks = {}, rules: Rules = {}; for (const n in S.desks) { const l = days(S.desks[n]!, S.rules[n]).slice(from).filter((x): x is string => !!x); desks[n] = [...new Set(l)].map((p) => [p, l.filter((x) => x === p).length]); rules[n] = { away: from }; } return { ...S, desks, rules, from, clock: `Monday, ${date(from + 1)}`, res: {}, asks: {}, waits: '', who: null, pull: 0, far: true }; };

/* ── what the large screen says ────────────────────────────────────────── */
type Act = [string, Press | 'reset' | 'free' | 'rest'];
export interface Words { big: string; sub: string; act?: Act; /** the line below is a quiet button */ quiet?: Press | 'mark'; gap?: string[] }
const BACK: Act = [told.back, 'reset'];
export function tell(S: State, i = S.pull): Words {
  const p = S.pick, P = S.day[p]!, promise = (q: string) => S.day[q]!, four = S.v === 4, D = shown(S, i), e = done(D, S.rules), E = e[p]!, a = S.asks[p], r = S.res[p], n = openIn(a).length, L = dateOf(S, p, E), over = S.w && S.d >= S.end, plain = say.day(D, p, S.rules, promise);
  if (S.v === 1) return { big: told.blame('David'), sub: '', act: !S.w ? [told.hand, pass] : over ? BACK : undefined };
  if (four && S.stage) { const { said, ticks } = learned(S), left = B.learns.length - S.runs; return { big: told.waits(p, said), sub: say4.mark(ticks), act: S.t === 'holds' ? (over ? [told.back, 'free'] : undefined) : S.end > SPAN ? undefined : S.runs < 6 || (S.quick && left) ? [told.again, again] : left ? [told.rest(left), 'rest'] : [told.pass, pass] }; }
  if (S.stage && S.said) return { big: S.waits ? told.waits(p, S.said) : plain, sub: S.waits ? told.written(p) : P < E ? 'Agreed.' : say.agreed(P - E), act: S.w ? (over ? BACK : undefined) : [told.pass, pass] };
  if (S.stage && a) return { big: plain, sub: '' };
  const mark = say4.mark(B.learns.slice(-10).map((x) => x[2])), big = four && L > P ? say4.day(p, L) : plain, late = lateOnes(S, e), go = after(S), on: Act | undefined = go ? [`Next: ${go}`, next] : undefined, moved = NAMES.filter((q) => dateOf(S, q, e[q]!) > promised(q)).length;
  if (a) return a.waits ? { big: told.waits(a.waits, dateOf(S, a.waits, S.day[a.waits]!)), sub: `Written by ${S.sent ? 'Dr. Voss' : `${PROJECTS[a.waits]![1]}, who leads ${a.waits}`}. ${a.who.join(' and ')} ${a.who.length > 1 ? 'are' : 'is'} asked.` } : { big: told.missing(n), sub: a.hand ? 'Open until noon.' : '', quiet: a.hand ? noon : undefined, act: a.hand ? ['Take the question back', takeBack] : undefined };
  if (i) { const [, desks, later, missed] = reach(S).stops[i]!, miss = Object.keys(missed);
    if (miss.length) return { big: '', gap: [p, ...miss].sort(), sub: S.sent ? 'Dr. Voss has this sentence now, with both prices.' : 'Open until Thursday, then Dr. Voss decides.', quiet: S.sent ? undefined : thursday };
    const twice = desks.find((w) => askOf(S, w)), other = twice && askOf(S, twice)!, cost = Object.keys(later).length ? say.cost(desks, later, () => 0, e) : four ? (L > P ? `${say4.promised(p)} ${say4.desks(desks.length)}` : say4.spare(desks.length, P - E)) : '';
    return desks.length ? { big: four && L <= P ? say4.keeps(p) : big, sub: S.failed ? 'The question wasn’t sent. Nothing has changed.' : other ? `${PROJECTS[other.p]![1]} is already asking ${twice}. Your question follows that answer.` : cost, act: [S.failed ? 'Send again' : say.ask(desks), send(true)] } : { big, sub: 'No desk has to change for that.' }; }
  if (S.waits === p && E <= P) return { big: told.waits(p, L), sub: four ? mark : told.written(p), quiet: four ? 'mark' : undefined, act: on };
  if (!late.length && !Object.keys(S.asks).length && (r || S.note)) return { big: say4.kept(NAMES.length, moved), sub: S.note || say.agreed(P - E), act: BACK };
  if (r && E <= P) return { big: four && L <= P ? say4.keeps(p) : big, sub: r.waits === p ? r.why! : L > P ? `Agreed. ${mark}` : say.agreed(P - E), quiet: r.waits !== p && L > P ? 'mark' : undefined, act: on };
  const top = rows(D, p, S.rules)[0]!, at = D[top]!.findIndex((x) => x[0] === p), start = S.rules[top]?.before?.[p], new_: Act = [say4.take(L), take];
  if (r) { const w = r.who.find((x) => r.said[x] === 'no'), none = r.who.filter((x) => r.said[x] === 'none').length, desk = `on ${w}’s desk`;
    if (none) return { big, sub: `No answer, so ${none === 1 ? 'one desk keeps its' : `${word(none)} desks keep their`} order.`, act: ['Ask again', askAgain] };
    if (w) return { big, sub: r.why === 'drawings' ? `It waits for drawings ${desk}.` : r.why === 'wait' ? `${D[w]!.find((x) => x[0] !== p)?.[0]} can’t wait ${desk}.` : r.why === 'person' ? `${p} needs somebody else ${desk}.` : `${p} can’t come first ${desk}${r.why ? `: “${r.why}”` : ''}.`, act: new_ };
    if (start) return { big, sub: `On ${top}’s desk it starts on ${weekday(start)}.`, act: new_ }; }
  const first = four ? say4.promised(p) : '';
  if (E > P && reach(S).stops.length === 1) { const d = D[top]![at]![1], room = days([[p, 99]], S.rules[top]).slice(S.from, P).filter(Boolean).length; return { big: at === 0 && d > room ? `${p} takes ${word(d)} days on ${top}’s desk, and there are ${word(room)}.` : say.rest(D, p, S.rules, promise), sub: first, act: new_ }; }
  /* on Monday one project may wait, if that helps others: its lead writes the name */
  if (S.v > 2 && E > P && p === 'Orion' && !r && !S.waits && !S.from) { const l = helped(S, p); if (l.length > 1) return { big: '', gap: [p], sub: told.helps(p, l) }; }
  return E > P ? { big: say.rest(D, p, S.rules, promise), sub: first } : four ? { big: say4.keeps(p), sub: '' } : { big: say.rest(D, p, S.rules, promise), sub: `Done on ${date(E)}, promised for ${date(P)}.` };
}
/** what a button in the gap says */
export const price = (S: State, q: string) => { const st = reach(S).stops[S.pull]!, plan = q === S.pick ? now(S)[q]! : done(shown(S), S.rules)[q]!; return !S.pull ? told.wait(q) : S.v === 4 ? say4.instead(q, named(plan, NUMBER, S.from)) : say.late(q, q === S.pick ? plan - S.day[q]! : st[3][q]!); };
/** why the line doesn't go any further */
export function why(S: State) { const { stops: s, hurts } = reach(S), p = S.pick; if (S.v === 4 && now(S)[p]! > S.day[p]!) return say4.stuck(NUMBER); if (hurts) return `Further isn’t possible: ${p} would make ${hurts} late.`; const D = shown(S, s.length - 1), w = rows(D, p, S.rules)[0]!, b = S.rules[w]?.before?.[p]; return b && b > 1 ? `Further isn’t possible: ${p} starts on ${weekday(b)} on ${w}’s desk.` : say.stuck(D, p); }
/** what is read aloud on the stage: the end of the weeks, and every "Again" */
export function speak(S: State): string {
  if (!S.stage) return ''; const x = B.learns[S.num - 1], c = S.choice && CHOICE[S.choice]; if (c && S.t === 'race') return `${c.button}. ${c.line}`;
  if (S.t === 'learns') return S.d < S.end || !x || S.num < S.runs ? '' : S.num === B.learns.length ? `${tell(S).big} ${tell(S).sub}` : x[2] ? 'On time. My next date is half a day earlier.' : 'Too late. My next date is two days later.';
  if (!S.w || S.d < S.end) return ''; const d = (k: number) => date(k), came = d(S.w.came);
  return `The tool said ${d(S.said)}. ${S.v === 2 ? 'Emre was called away and fell ill. ' : S.v === 3 ? 'The crane came and the hook stayed empty. ' : ''}Orion came on ${came}${S.v === 4 ? ', and the crane lifts it' : ''}.`;
}

/* ── where a plan can begin: for the loops, the lab and Figma ──────────── */
export const WAY = ['monday', 'held-28', 'held-26', 'pulled', 'asked-0', 'asked-1', 'asked', 'answered', 'perseus', 'waits', 'on-time'] as const;
const all = (S: State): State => Object.values(S.asks).flatMap(openIn).reduce((T, w) => reply(w, 'yes')(T), S);
const STEP: Press[] = [(S) => S, hold(1), hold(2), furthest, send(false), reply('David', 'yes'), reply('Mei', 'yes'), reply('Sofia', 'yes', { before: 3 }), choose('Perseus'), furthest, (S) => all(write('Phoenix')(S))];
export type Start = (typeof WAY)[number] | 'cut' | 'away' | 'too-much' | 'waiting';
const made = (at: Start, v: Version): State => { const S0: State = { ...ZERO, v }; return at === 'cut' ? furthest({ ...S0, cut: true }) : at === 'waiting' ? wait(S0) : at === 'away' ? { ...away('Emre', [1, 3])(made('answered', v)), far: false } : at === 'too-much' ? { ...longer('Felix', 'Orion', 2)(made('answered', v)), far: false } : STEP.slice(1, WAY.indexOf(at) + 1).reduce((S, f) => f(S), S0); };
/** try 4 begins where try 3 ended: Orion waits until 29 January */
const START = (v: Version): State => { const S: State = { ...ZERO, v, stage: true, t: 'works', rows: ROWS[v] }; return v === 4 ? { ...wait(S), t: 'works' } : S; };
/** from one moment of a try to the next, without a hand */
const MOVE: Record<Version, Press[]> = { 1: [pass], 2: [(S) => (S.said ? S : all(send(false)(S.pull || S.asks.Orion ? S : furthest(S)))), pass], 3: [(S) => (S.said ? S : wait(S)), pass, answer('a')], 4: [run(B.learns.length), (S) => pass(run(B.learns.length)(S)), (S) => ({ ...S, t: 'free' })] };

/* ── the store ─────────────────────────────────────────────────────────── */
export type Store = ReturnType<typeof fresh>;
/** a separate plan for each loop, so that playing there never changes the one on the way. `stage` = one of the tries */
export function fresh(start: Start = 'monday', v: Version = 4, stage = false) {
  const S0 = stage ? START(v) : made(start, v), names = TRIES[v - 1]!.at as readonly string[], at = (S: State) => names.indexOf(S.t); let S = S0, past: State[] = [], timer = 0, /** the last thing a hand has done, scrolling never goes back behind it */ mark = S0;
  const views = new Set<() => void>(), ears = new Set<(at: string) => void>(), put = (T: State) => { if (T === S) return; S = T; views.forEach((f) => f()); }, then = (f: () => void, ms: number) => { clearTimeout(timer); timer = window.setTimeout(f, ms); };
  const settle = (T: State) => { const t = S.t; put(T); mark = T; if (T.stage && T.t !== t) ears.forEach((f) => f(T.t)); };
  /* the others answer by themselves, 0.9 and 1.6 seconds after the press; on the stage all of them do, one after the other */
  const arm = (first = true) => { const a = Object.values(S.asks).find((x) => x.hand && openIn(x).some((w) => !x.mine.includes(w))); if (!a) return; const l = openIn(a).filter((w) => !a.mine.includes(w)); then(() => { settle(reply(l[0]!, 'yes')(S)); arm(false); }, S.stage ? 400 : first ? 900 : 700 / Math.max(1, a.who.length - a.mine.length - 1)); };
  const nod = (T: State, end: State) => { put(T); const w = openIn(T.asks.Orion)[0]; if (w) then(() => nod(openIn(T.asks.Orion).length > 1 ? reply(w, 'yes')(T) : end, end), 100); };
  /** THE WEEKS PASS. Everything on the screen follows from the day `d`, so they can be cut off at any time: then T stands there. By hand 60 ms a day, by scrolling 30. The telephone and the empty hook stop them for a moment */
  const play = (T: State, hand: boolean) => {
    const runs = T.t === 'learns', ms = runs ? 14 : T.v === 4 ? (hand ? 90 : 45) : hand ? 60 : 30;
    if (!T.w || T.w === S.w || calmMotion()) { clearTimeout(timer); put(T); return; }
    const day = (d: number) => { put(d < T.d || runs ? { ...T, d, num: runs ? T.num - 1 : T.num, quick: !hand } : { ...T, quick: !hand }); if (d < T.d) then(() => day(d + 1), T.v === 1 && !d ? (hand ? 760 : 340) : T.v === 2 && d === RING ? (hand ? 520 : 240) : T.v === 3 && d === T.said ? 520 : ms); else if (runs) then(() => put(T), 220); }; day(0);
  };
  const learn = (k: number, ms: number, hand = false) => { const T = { ...run(k)(S), quick: true, end: k < B.learns.length ? 99 : SPAN }; if (hand) settle(T); else put(T); if (k < B.learns.length) then(() => learn(k + 1, ms, hand), ms); };
  const api = {
    get: () => S, on: (f: () => void) => { views.add(f); return () => { views.delete(f); }; },
    /** hears which moment of a try a hand has reached */ hear: (f: (at: string) => void) => { ears.add(f); return () => { ears.delete(f); }; },
    press: (f: Act[1]) => {
      if (f === 'reset') { past = []; clearTimeout(timer); settle(S0); return; } if (f === 'free') { clearTimeout(timer); put({ ...S, t: 'free' }); ears.forEach((g) => g('free')); return; }
      if (f === 'rest') { if (calmMotion()) settle(run(B.learns.length)(S)); else learn(S.runs + 1, 58, true); return; }
      const old = S, T = f(S); if (T === S) { if (f === pass && !bench) void load().then(() => api.press(f)); return; } past = [...past.slice(-60), old]; clearTimeout(timer);
      if (T.w && T.w !== S.w) { mark = T; const t = old.t; play(T, true); if (T.t !== t) ears.forEach((g) => g(T.t)); } else settle(T); arm(); },
    /** looking somewhere else is no change, so there is nothing to take back */ look: (f: Press) => { settle(f(S)); arm(); },
    undo: () => { const T = past.at(-1); if (!T) return; past = past.slice(0, -1); clearTimeout(timer); settle(T); arm(); }, canUndo: () => past.length > 0,
    /** scrolling, or a press on a number: goes to this moment, and plays what happens in it. It never takes back what a hand has done. Only try 4 begins again, because its plan lives on in the free tool */
    go: (to: string) => {
      const i = names.indexOf(to), cur = at(S); if (i < 0 || i === cur) return; if (v === 4 && !i && at(mark) > 1) mark = S0; const m = at(mark); if (i <= m) { clearTimeout(timer); put(mark); return; }
      const T = MOVE[v].slice(m, i - 1).reduce((U, f) => f(U), mark), end = MOVE[v][i - 1]!(T); clearTimeout(timer); if (i < cur) { put(end); return; } put(T);
      if (end.t === 'learns' && !calmMotion()) learn(T.runs + 1, 50); else if (end.t === 'agreed' && !calmMotion()) nod(T.asks.Orion ? T : send(false)(T.pull ? T : furthest(T)), end); else play(end, false);
    },
    /** 0..1 by scrolling: how many of the forty times have run. A hand that was faster stays ahead */ scrub: (f: number) => { const k = Math.floor(B.learns.length * f + 0.001); if (at(mark) > 1 || (k <= mark.runs && S.runs === mark.runs && S.t === mark.t)) return; clearTimeout(timer); put(k > mark.runs ? { ...run(k)(mark), quick: true } : mark); },
  };
  return api;
}
/** the day on which the telephone rings on Emre's desk */ export const RING = B.calls[2]!.find((c) => c[0] === 'Emre')![1];
/** the four tries of the page, each with a plan of its own, and the finished tool */
export const nexus: Record<Version, Store> = { 1: fresh('monday', 1, true), 2: fresh('monday', 2, true), 3: fresh('monday', 3, true), 4: fresh('monday', 4, true) }, free = fresh();
export const usePlan = (st: Store) => useSyncExternalStore(st.on, st.get, st.get);
/** what a device shows: the store of the try, the plan that is on the glass, and its state. At the end of try 4 that is the free tool */
export function useTry(version?: Version, store?: Store) { const way = store ?? (version ? nexus[version] : free), a = usePlan(way), st = a.t === 'free' ? free : way; return [way, st, usePlan(st), a] as const; }
/** a moment from outside, and the moments a hand has reached */
export function useAt(way: Store, at?: string, onAt?: (name: string) => void, go = way.go) { const ear = useRef(onAt); ear.current = onAt; useEffect(() => { if (at) go(at); }, [at, way]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => way.hear((m) => ear.current?.(m)), [way]); }
