import { createContext, useContext, useEffect, useRef, useSyncExternalStore } from 'react';
import { calmMotion } from '../../../ui/kit';
import { ofDay, TRIES } from '../bench';
import { count, DAY, euro, hm, LINDNER, LOW, many, MIDNIGHT, MONEY, short, TODAY, TOP, waits, WEBER, weekday, WHY, type Pay } from './data';
import { AT, date, DESK, end, MINE, NOW_AT, ONE_EURO, OUT, PAID, PARTS, PLAY, SCREENS, TOLD, TOLD_ANSWER, until, type Answer, type No, type Shot, type Step, type StopName } from './tries';

/* One small store for both ends. A press on the phone is seen in the hand, on
   the desk and on the other phone. `at` is the moment the whole thing is in: it
   is set from outside (somebody scrolls) or by a hand, and whoever wants to know
   hears about it either way. The finished prototype has the moments below, the
   tries have their stops (tries.ts). */
export type Moment = 'new' | 'asleep' | 'asks' | 'sent' | /** sent with the small button, no night */ 'once' | /** taken back */ 'back' | 'line' | /** the line has been moved */ 'pulled';
export const MOMENTS: readonly Moment[] = ['new', 'asleep', 'asks', 'sent', 'once', 'back', 'line', 'pulled'];
export type Did = 'asleep' | 'sent at once' | 'taken back' | /** at the other end */ 'given back';
export type Fault = 'offline' | 'short' | 'call';
export interface State {
  at: Moment; /** the same in a try */ stop: StopName | null;
  /** which try. 0 = the finished prototype, that is try 2 with the dentist */ version: 0 | No; /** the whole picture (tries.ts), and what a hand has changed in it */ shot: Shot; answer: Answer; /** the string, 0 to 1 */ pull: number; /** read aloud when a stop has come to its end */ say: string;
  /** the payment it begins with */ pay: Pay; /** nights it has slept */ nights: number; /** how it ended */ how: 'sent' | 'once' | 'back' | null; /** in the account */ money: number;
  /** the clock of the phone, minutes since the first midnight, and how long it takes to get there */ time: number; ms: number;
  /** the button that is going down */ press: 'a' | 'b' | null; /** the finger is being read */ print: boolean; why: boolean; /** older bookings are open */ older: boolean; fault: Fault | null; /** is there a connection */ net: boolean; /** the golden button is gone after the press: the phone takes over whoever uses the keys */ lead: boolean;
  /** the desk */ line: number; small: number; /** a week later: one knows who was a crook */ late: boolean; /** the payment on the phone */ pick: Pay; /** the phone belongs to that customer */ other: boolean;
  /** what the customers on the phone did with their payment */ did: Record<number, Did>; /** somebody has touched the desk */ open: boolean; /** the line that runs along beside the one in use */ trial: [number, number] | null; /** a colleague tries one already */ mara: number | null; /** the day could not be loaded, this is the last one */ stale: boolean;
}
const EVENING = 1300, EIGHT = 480, SCREEN: Record<Moment, Shot['you']> = { new: 'new', asleep: 'bed', asks: 'asks', sent: 'sent', once: 'sent', back: 'back', line: 'sent', pulled: 'sent' };
const FIRST: State = { at: 'new', stop: null, version: 0, shot: end('1'), answer: 'alarm', pull: 0, say: '', pay: LINDNER, nights: 0, how: null, money: MONEY, time: LINDNER.t, ms: 0, press: null, print: false, why: false, older: false, fault: null, net: true, lead: false, line: TODAY, small: 0, late: true, pick: WEBER, other: false, did: {}, open: false, trial: null, mara: null, stale: false };

/** what the phone shows */
export type View = 'pay' | 'bed' | 'asks' | 'sent' | 'back' | 'account' | 'theirs' | 'taken' | 'strung' | 'still' | 'home' | Fault;
export const atDesk = (s: State) => s.at === 'line' || s.at === 'pulled';
/** the desk of try 4: strange payments hang on a string */
export const strung = (s: State) => s.version === 4 && !s.stop;
export const view = (s: State): View => {
  if (s.fault) return s.fault; const y = s.shot.you, d = s.did[s.pick.id];
  if (s.other) return d === 'asleep' ? 'bed' : d === 'taken back' ? 'back' : d ? 'sent' : 'pay';
  return y === 'new' ? 'pay' : y === 'forgotten' ? 'bed' : s.older && y !== 'bed' ? 'account' : y;
};
export const shown = (s: State) => (s.other ? s.pick : s.shot.pay);
/** is Not now the big button on the phone? */
export const sleepy = (s: State) => waits(shown(s), s.other ? s : { line: TRIES[(s.version || 2) - 1]!.ask, small: 0 });
/** the golden line ends in the big button as long as the payment can still wait, or can be taken back. Otherwise it runs on behind the phone */
export const ends = (s: State) => { const v = view(s); return v === 'pay' ? sleepy(s) : ['asks', 'theirs', 'strung'].includes(v); };
/** all that has left the account of the visitor, the last one on top: [how many days after 17 December, to, for, euros] */
export function booked({ shot: q, version: v }: State) {
  const row = (day: number, x: Pay, eur = x.eur) => [day - PAID, x.to, x.what, eur] as const, out = q.you === 'home' ? MINE : ['sent', 'theirs', 'strung', 'still'].includes(q.you) ? q.pay.eur : 0;
  return [...(out ? Array.from({ length: q.parts ? Math.min(PARTS - 1, q.day) : 1 }, (_, i) => row((v ? Math.min(q.day, q.parts ? 9 : OUT) : q.day) - i, q.pay, out)) : []), ...(v > 2 || q.pay.before ? [row(OUT, ONE_EURO)] : []), ...(v === 4 ? [row(OUT, LINDNER)] : [])];
}
export const left = (s: State) => s.money - booked(s).reduce((n, b) => n + b[3], 0);
/** when it asks again, in the words of the phone */
export const wakes = (s: State) => (s.stop || s.other || s.nights < 2 ? '' : `${weekday(s.nights)}, `) + hm(EIGHT);

/** the phone at the other end, beside the desk of try 4. A week later one knows who was a crook, and he wants to send it on */
export type End = 'face' | 'hold' | 'send' | 'got' | 'free' | 'held' | 'gave' | 'sent';
export const other = (s: State): End => { const d = s.did[s.pick.id], tied = s.pick.s >= s.line; return d === 'asleep' ? 'held' : d === 'given back' ? 'gave' : d ? 'sent' : s.pick.crook && s.late ? (tied ? 'hold' : 'send') : tied ? 'got' : 'free'; };
/** the last day of its string. It went out in the morning after, if the app asked first */
export const off = (s: State) => date((s.pick.s >= TODAY ? OUT : PAID) + until({ ...TRIES[3]!, from: s.line }, s.pick.s) - OUT);

/** what the desk counts, in both of its settings */
export const tally = (s: State) => { const c = count(s); if (!strung(s)) return c; const { crooks, honest } = ofDay(s.line); return { ...c, crooks, honest, big: crooks + honest }; };
/** the line that is in use, and how far down it goes */
export const today = (s: State) => (strung(s) ? NOW_AT : TODAY), low = (s: State) => (strung(s) ? NOW_AT : LOW);
const pays = (n: number, kind = '') => `${n || 'no'} ${kind}payment${n === 1 ? '' : 's'}`, honest = (n: number) => pays(n, 'honest ');
/** the live sentence of the page, under the headline of the desk */
export function sentence(s: State): string {
  if (strung(s)) return DESK.live(s.line);
  const c = count(s), at = `Line at ${s.line}: Not now for `;
  if (!c.big) return `${at}nobody.`;
  if (!s.late) return `${at}${pays(c.big)}.`;
  const ninth = DAY.filter((p) => p.crook).pop()!;
  if (waits(ninth, s)) return `The ninth crook wanted ${ninth.eur.toFixed(2)} euros. For that, Not now is big for ${c.honest - count({ line: Math.min(...DAY.filter((p) => p.crook && p !== ninth).map((p) => p.s)), small: 0 }).honest} more honest payments.`;
  return `${at}${c.crooks} of ${c.allCrooks} crooks and ${honest(c.honest)}.`;
}
/** the same for the handle of the line */
export const spoken = (s: State) => { if (strung(s)) return DESK.live(s.line); const c = count(s); return `Line at ${s.line}. Not now is big for ${!c.big ? 'nobody' : s.late ? `${c.crooks} of ${c.allCrooks} crooks and ${honest(c.honest)}` : pays(c.big)}.`; };
export const join = (w: { top?: string; ask?: string; sum?: string; under?: string }) => [w.top, w.ask, w.sum, w.under].filter(Boolean).map((x) => x!.replace(/\.$/, '')).join('. ') + '.';
/** what a screen reader hears when the phone has changed */
export function told(s: State): string {
  if (s.say) return s.say; const p = shown(s), v = view(s), who = short(p.to);
  if (v in SCREENS) return join(SCREENS[v as 'still']);
  return v === 'pay' ? `${who}, ${euro(p.eur)}. The big button is ${sleepy(s) ? 'Not now' : 'Send'}.` : v === 'bed' ? `Asleep until ${wakes(s)}. Nothing has left ${s.other ? 'the' : 'your'} account.` : v === 'asks' ? `Still want to pay ${who}? ${euro(p.eur)}`
    : v === 'sent' ? `Sent. ${euro(p.eur)}` : v === 'back' ? 'Taken back. Nothing was sent.' : v === 'account' ? `In the account: ${euro(left(s))}` : v === 'offline' ? 'No connection. Nothing was sent.' : v === 'short' ? `${euro(s.money)} are in the account. ${euro(p.eur)} can’t go out today.` : 'You are on a call. Is somebody telling you to pay?';
}
export const reason = (p: Pay, phone?: boolean) => WHY[p.why]![phone ? 1 : 0];
/** `at` may also say what every try has: it works, it breaks, and the last one holds */
export const stop = (v: No, at?: string): StopName | undefined => (AT.includes(at as StopName) ? (at as StopName) : at === 'works' ? `${v}` as StopName : at === 'breaks' || at === 'holds' ? (v < 4 ? `${v} broke` : '4 pulled') as StopName : undefined);

export function makeApp(start: Partial<State> = {}) {
  const first = { ...FIRST, ...(start.version === 4 && { pick: LINDNER }), ...start }, picture = (m: Moment, n: number): Shot => ({ ...first.shot, ...(!start.shot && { pay: first.pay, you: SCREEN[m], day: PAID + n, time: m === 'new' ? first.pay.t : m === 'asleep' ? EVENING : EIGHT + (m === 'asks' ? 0 : 2) }) });
  let s: State = { ...first, shot: picture(first.at, first.at === 'asleep' || first.at === 'once' ? first.nights - 1 : first.nights) }, timer = 0, frame = 0, goal: string | null = null; const ears = new Set<() => void>(), hears = new Set<(m: string) => void>();
  /** `quiet` = the page has asked for it and knows it already */
  const set = (p: Partial<State>, quiet?: boolean) => { const was = s.stop ?? s.at; s = { ...s, ...p }; ears.forEach((f) => f()); const is = s.stop ?? s.at; if (is !== was) { goal = null; if (!quiet) hears.forEach((f) => f(is)); } };
  const later = (ms: number, f: () => void) => { clearTimeout(timer); timer = window.setTimeout(f, calmMotion() ? 0 : ms); };
  const busy = () => s.press !== null || s.print, still = { press: null, print: false, why: false, fault: null } as const;
  /** the button goes down, then it happens */
  const down = (b: 'a' | 'b', then: () => void) => { set({ press: b }); later(90, then); };
  /** the finger is read, then the money goes out: here one says yes, not before */
  const finger = (b: 'a' | 'b', then: () => void) => down(b, () => { set({ press: null, print: true }); later(600, () => (s.net ? then() : set({ ...still, fault: 'offline' }))); });
  const did = (d: Did) => set({ ...still, did: { ...s.did, [s.pick.id]: d } });
  /** a new picture. The clock runs when time passes, and faster when many days pass */
  const change = (p: Partial<Shot>, more: Partial<State> = {}, quiet?: boolean) => { const shot = { ...s.shot, ...p }, time = (shot.day - PAID) * MIDNIGHT + shot.time, gap = Math.abs(time - s.time); set({ ...still, older: false, shot, time, ms: gap > 2 * MIDNIGHT ? 800 : gap < 30 ? 0 : s.stop ? 420 : 1100, ...more }, quiet); };

  /* ── what a payment can do ── */
  const sleep = () => { change({ you: 'bed', time: EVENING }, { at: 'asleep', nights: s.nights + 1 }); if (s.stop && s.version > 1) later(1300, wake); };
  const wake = () => { clearTimeout(timer); change({ you: 'asks', day: s.shot.day + 1, time: EIGHT }, { at: 'asks' }); };
  const back = () => change({ you: 'back', mine: null }, { at: 'back', how: 'back' });
  const out = () => { const night = view(s) === 'asks' || s.shot.you === 'asks'; if (night && left(s) < s.shot.pay.eur) set({ ...still, fault: 'short' }); else change({ you: 'sent', mine: null, time: s.shot.time + 2 }, { at: night ? 'sent' : 'once', how: night ? 'sent' : 'once' }); };

  /* ── a try is played ─────────────────────────────────────────────────────
     Every stop is a list of steps. Whoever scrolls sees them run by themselves,
     the presses, too. Whoever presses the right button goes on with it, and from
     then on a step with a press waits for the hand, five seconds at most. */
  let todo: readonly Step[] = [], byHand = false, touched = false; const kept: Partial<Record<No, Partial<State>>> = {};
  /** pulls the string from where it is */
  const draw = (to: number, ms: number, then?: () => void) => {
    cancelAnimationFrame(frame); if (calmMotion()) { set({ pull: to }); then?.(); return; } const from = s.pull, t0 = performance.now(), run = (t: number) => { const u = Math.min(1, Math.max(0, (t - t0) / ms)), e = to ? u * u * (3 - 2 * u) : 1 - (1 - u) ** 3 * Math.cos(u * 7); set({ pull: Math.max(0, from + (to - from) * e) }); if (u < 1) frame = requestAnimationFrame(run); else then?.(); }; frame = requestAnimationFrame(run);
  };
  const press = (b: 'a' | 'b' | 'pull', then: () => void) => (b === 'pull' ? draw(1, 700, then) : (b === 'b' ? finger : down)(b, then));
  const step = () => { const p = todo[0]![1]; todo = todo.slice(1); change(p); next(); };
  const next = () => {
    if (!todo.length) { set({ say: s.stop === '3 answer' ? TOLD_ANSWER[s.answer] : TOLD[s.stop!] }); return; }
    const [ms, , b] = todo[0]!; if (!b && !ms) step(); else if (!b) later(ms, step); else later(byHand ? 5000 : ms, () => { byHand = false; press(b, step); });
  };
  /** `pressed` = a hand has done the first press already */
  const play = (n: StopName, pressed = false, answer = s.answer, quiet = !pressed) => {
    clearTimeout(timer); cancelAnimationFrame(frame); const quick = calmMotion(), i = AT.indexOf(n); todo = quick ? [] : n === '3 answer' ? PLAY[n][answer] : PLAY[n]; byHand = pressed; touched ||= pressed;
    const now = !todo[0]?.[2] || pressed, was = pressed || !i ? s.shot : end(AT[i - 1]!, answer), shot = quick ? end(n, answer) : now ? { ...was, ...todo[0]![1] } : was; if (now) todo = todo.slice(1);
    change(shot, { stop: n, version: +n[0]! as No, answer, pull: n === '4 pulled' ? (quick ? 1 : s.pull) : 0, how: null, say: '' }, quiet); next();
  };
  /* Whoever scrolls fast misses nothing: what is still to come in a stop runs through quickly, stands for a moment, and only then the next one begins */
  const line: StopName[] = [], hurry = () => { cancelAnimationFrame(frame); if (todo.length) { const p = todo[0]![1]; todo = todo.slice(1); change(p); later(todo.length ? 100 : 420, hurry); } else if (line.length) { play(line.shift()!); if (line.length) later(300, hurry); } };
  const follow = (n: StopName) => { const last = line.at(-1) ?? s.stop; if (n === last) return; if (last && AT.indexOf(n) === AT.indexOf(last) + 1 && (todo.length || line.length) && !calmMotion()) { if (line.push(n) === 1) hurry(); } else { line.length = 0; play(n); } };
  const halt = () => { clearTimeout(timer); cancelAnimationFrame(frame); todo = []; line.length = 0; touched = true; };
  /** another version comes to the front. What a hand has done in the one before stays there, and is there again when it comes back */
  const open = (v: No, at?: string) => {
    const n = stop(v, at); if (n) return follow(n); if (v === s.version && s.stop) return;
    if (s.stop && touched) kept[s.version as No] = { stop: s.stop, shot: todo.reduce((q, [, p]) => ({ ...q, ...p }), s.shot), answer: s.answer, older: s.older, pull: s.pull };
    const was = kept[v]; if (!was) { play(`${v}`); touched = false; return; } halt(); change(was.shot!, { ...was, version: v, ms: 0, say: '' }, true);
  };

  /** a = the button that waits or takes back, b = the one that goes on, whichever of them is big */
  const act = (b: 'a' | 'b') => {
    if (busy()) return; const v = view(s), a = b === 'a';
    if (s.other) { const o = other(s); return strung(s) ? down(b, () => did(o === 'hold' && a ? 'asleep' : o === 'send' && !a ? 'sent at once' : 'given back')) : a ? down(b, () => did('asleep')) : finger(b, () => did('sent at once')); }
    if (s.stop) {
      /* on the way: a step that waits for this press, or the first one of the next stop */
      if (todo[0]?.[2] === b && v === 'asks') { byHand = touched = true; return press(b, step); }
      const n = AT[AT.indexOf(s.stop) + 1]; if (n && n !== '3 answer' && +n[0]! === s.version && PLAY[n][0]![2] === b && (v === 'pay' || v === 'theirs' || (v === 'asks' && s.version === 4))) { halt(); return press(b, () => play(n, true)); }
      halt(); if (v === 'strung' && a) return draw(1, 700, () => play('4 pulled', true));
      if (v === 'theirs' || v === 'strung') return down(b, () => set({ ...still, older: true })); if (v === 'still') return a || down(b, () => { set({ pull: 0 }); play('4 string', true); });
    }
    if (v === 'short' || v === 'call') return down(b, v === 'call' ? () => set(still) : a ? sleep : back);
    if (!a) return finger(b, out); down(b, v === 'asks' ? back : v === 'offline' && s.shot.you === 'bed' ? () => set(still) : sleep);
  };
  /* the desk of try 4 begins with the line where it stood in try 2, and after a moment it runs down by itself */
  const enter = () => { const quick = calmMotion(), to = strung(s); set({ ...still, at: 'line', older: false, late: true, line: s.open ? s.line : quick ? today(s) : TODAY, ...(to && !s.open && { pick: LINDNER }) }); if (quick) seat(); else later(to ? 60 : 700, seat); };
  const seat = () => { set({ other: true, time: s.pick.t, ms: 0 }); if (strung(s) && !s.open && s.line !== NOW_AT) later(900, () => set({ line: NOW_AT })); };
  const pull = (to: number, hand = true) => {
    const n = Math.max(low(s), Math.min(TOP, Math.round(to))), o = s.line; if (n === o || s.stale) return;
    /* the phone shows the last one that crossed the line. If there are several: the crook, once one knows it, otherwise the largest amount */
    const over = DAY.filter((p) => p.eur >= s.small && (n < o ? p.s >= n && p.s < o : p.s >= o && p.s < n)).sort((a, b) => (n < o ? a.s - b.s : b.s - a.s) || (s.late ? +b.crook - +a.crook : 0) || b.eur - a.eur)[0] ?? s.pick;
    clearTimeout(timer); set({ ...still, at: 'pulled', line: n, pick: over, other: true, time: over.t, ms: 0, did: {}, open: s.open || hand });
  };

  return {
    get: () => s, set, open,
    on: (f: () => void) => { ears.add(f); return () => { ears.delete(f); }; },
    hear: (f: (m: string) => void) => { hears.add(f); return () => { hears.delete(f); }; },
    /** from outside. What a hand has done is never undone: a payment that is gone doesn't fall asleep again, a line that somebody holds is not pulled */
    go: (to: string) => {
      const m = to as Moment; if (!MOMENTS.includes(m) || m === goal || (m === s.at && !goal)) return;
      const night = m === 'asleep' || m === 'asks' || m === 'sent'; if (night && (s.how || atDesk(s))) return;
      const was = s.at, idle = !busy(); clearTimeout(timer); goal = m;
      if (m === 'new') set({ ...first, at: 'new', shot: picture('new', 0) });
      else if (m === 'asleep' && was === 'new' && idle) down('a', sleep);
      else if (m === 'asks' && was === 'asleep') wake();
      else if (m === 'sent' && was === 'asks' && idle) finger('b', out);
      else if (m === 'line') { if (was !== 'pulled') enter(); else if (s.open) set({ at: m }); else { pull(today(s), false); set({ at: m }); } }
      else if (m === 'pulled') { if (!atDesk(s)) set({ other: true, late: true }); if (s.open) set({ at: m }); else pull(strung(s) ? NOW_AT : TODAY - 1, false); }
      else { const n = m === 'once' || m === 'back' ? s.nights : Math.max(1, s.nights); change(picture(m, m === 'asleep' ? n - 1 : n), { at: m, how: m === 'sent' || m === 'once' || m === 'back' ? m : null, nights: n, ms: 0 }); }
      goal = m === s.at ? null : goal;
    },
    act, wake: () => { if (s.at === 'asleep') { set({ lead: true }); wake(); } },
    back: () => { if (busy()) return; if (s.other) return did('taken back'); if (s.stop) halt(); back(); }, send: () => { if (busy()) return; if (s.stop) halt(); finger('b', s.other ? () => did('sent at once') : out); }, again: () => { if (!busy()) { if (s.stop) halt(); sleep(); } },
    /** the ring is moved by a finger. `done` = let go */
    tug: (p: number, done?: boolean) => { if (s.shot.you !== 'strung') return; touched = true; if (!done) { cancelAnimationFrame(frame); set({ pull: p }); } else if (p > 0.73) draw(1, 120, () => play('4 pulled', true)); else draw(0, 300); },
    /** after try 3 the visitor decides */ decide: (a: Answer) => { touched = true; play('3 answer', false, a, false); },
    /** a press on the phone at the other end, in try 4 */ his: (b: 'a' | 'b') => { halt(); if (b === 'a') change({ him: 'asleep' }); else draw(1, 500, () => play('4 pulled', true)); },
    /** the letter is put aside */ aside: () => { halt(); change({ letter: false }); },
    /** back to the question of this customer */ undo: () => { if (s.stop) return set({ older: false }); const { [s.pick.id]: _, ...rest } = s.did; set({ ...still, did: rest }); },
    pull, touch: () => { if (!s.open) set({ open: true }); },
    /** the desk of try 2 or of try 4 */ turn: (v: 0 | No) => { if (v === s.version) return; clearTimeout(timer); set({ ...still, version: v, line: v === 4 ? NOW_AT : TODAY, small: 0, trial: null, did: {} }); },
    choose: (p: Pay) => { clearTimeout(timer); set({ ...still, pick: p, other: true, time: p.t, ms: 0, open: true }); },
    allow: (small: number) => set({ small, open: true, did: {} }),
    tryIt: (on: boolean) => set({ trial: on ? [s.line, s.small] : null }),
  };
}
export type App = ReturnType<typeof makeApp>;
/** the one all devices of the page use */
export const app = makeApp();
/** another one for a part that lives on its own (a loop, the sheet of parts, the desk of try 4): <OneApp value={makeApp({ ... })}> */
const Which = createContext(app); export const OneApp = Which.Provider; export const useStore = () => useContext(Which);
export const useApp = () => { const a = useStore(); return useSyncExternalStore(a.on, a.get, a.get); };
export interface Device { /** the moment, from outside in. `onAt` = a hand has gone on to another one */ at?: string; onAt?: (name: string) => void; /** which try, 1 to 4. Without it: the finished prototype */ version?: number }
/** `desk` = this device is the desk: it knows two settings, and it plays no try */
export function useMoment({ at, onAt, version }: Device, desk?: boolean) {
  const a = useStore(), f = useRef(onAt); f.current = onAt;
  useEffect(() => a.hear((m) => f.current?.(m)), [a]);
  useEffect(() => { if (version && !desk) a.open(version as No, at); else { if (version) a.turn(version === 4 ? 4 : 2); if (at) a.go(at); } }, [a, at, version, desk]);
}
/** "69", or "69 from 250 €" when small amounts are left alone */
export const rule = (line: number, small: number) => `${line}${small ? ` from ${many(small)} €` : ''}`;
