import { useEffect, useRef, useSyncExternalStore } from 'react';
import { bandFor, bandOf, daysFrom, first, homeOf, HOMES, inBand, KIDS, later, mlOf, n1, OLD_ML, plus, RULES, sizeOf, STORY, type Id, type Size } from './data';

/* ONE STATE FOR BOTH SCREENS. The desk of the pharmacy and the phone at home
   read and write the same room, so a press on one is seen on the other. Only
   what somebody has done stands in it. Whether there is a line, why not, and
   which face the phone shows is worked out by `look`. */

/** the moments of the way (research/proto/milli.md, part 6), and what can follow */
export const MOMENTS = ['milli-1-set', 'milli-2-weigh', 'milli-3-hold', 'milli-4-given', 'milli-5-ended', /** afterwards everything can be pressed */ 'milli-5-free', /** its own room */ 'milli-6-wrong', 'milli-6-no', 'milli-6-yes'] as const;
export type Moment = (typeof MOMENTS)[number];

export interface Case {
  /* the desk */ mg: number; bottle: number; /** a larger syringe than needed */ size: Size | null; kg: number; day: string; setAt: string | null; mixed: boolean; /** a line of another strength is still at home */ old: boolean; seen: boolean;
  /** somebody was asked and has not answered yet */ wait: null | 'doctor' | 'weight'; /** the answer */ news: null | 'new' | 'same'; /** the syringe at home is another one */ other: boolean;
  /* at home */ woke: boolean; home: number | null; /** how full the real syringe is, and so where its golden mark stands */ own: number; tries: number; given: { ml: number; at: string } | null; /** a dose of tonight, from before the line was set again */ before: { ml: number; at: string } | null;
  /** what the parents have opened */ open: null | 'help' | 'cant' | 'far' | 'see' | 'again' | 'call' | 'nobody'; /** a weight that has to be typed twice */ far: number | null;
}
export interface State {
  who: Id; /** 0 the afternoon, 1 the night, 2 half a year later */ day: 0 | 1 | 2; net: boolean; /** nobody waits at all */ empty: boolean; /** the last window of the page */ wrong: boolean; /** and there the line has opened, too late */ broke: boolean;
  c: Record<Id, Case>; at: Moment; /** counts what a hand has done, never what the page did */ hand: number;
  /** what is said aloud */ said: { by: 'desk' | 'home'; t: string; n: number }; /** which row of the order asks for attention */ hint: number;
}
export type Stop = 'old' | 'two' | 'strength' | 'mix' | 'grown' | 'light' | 'meet';
export type Face = 'sleep' | 'none' | 'bin' | 'already' | 'weigh' | 'help' | 'cant' | 'far' | 'hold' | 'again' | 'see' | 'given' | 'ended' | 'stop' | 'call' | 'nobody';

const TIME = [STORY.desk, STORY.night, STORY.later] as const;
const fresh = (id: Id): Case => { const k = KIDS[id]; return { mg: k.mg, bottle: k.bottle, size: null, kg: k.kg, day: k.day, setAt: null, mixed: !k.powder, old: !!k.old && k.old[0] !== k.bottle, seen: false, wait: null, news: null, other: false, woke: false, home: null, own: mlOf(k.mg, k.bottle), tries: 0, given: null, before: null, open: null, far: null }; };
const start = (): State => ({ who: 'mia', day: 0, net: true, empty: false, wrong: false, broke: false, c: Object.fromEntries((Object.keys(KIDS) as Id[]).map((id) => [id, fresh(id)])) as Record<Id, Case>, at: 'milli-1-set', hand: 0, said: { by: 'desk', t: '', n: 0 }, hint: 0 });

/** everything that follows from what was done, for one child */
export function look(s: State, id: Id = s.who) {
  const c = s.c[id], k = KIDS[id], today = TIME[s.day][0], clock = TIME[Math.max(1, s.day) as 1 | 2][1], band = bandOf(c.mg), ml = mlOf(c.mg, c.bottle), fit = sizeOf(ml), size = c.size && fit && c.size > fit ? c.size : fit, fits = (kg: number) => inBand(kg, band);
  const known = c.home ?? c.kg, /** a child grows, it doesn't jump */ grown = known > c.kg && (known - c.kg) / c.kg <= RULES.far, out = !!c.setAt && c.home !== null && !fits(c.home);
  const stop: Stop | null = out ? (c.home! >= band[1] ? 'grown' : 'light') : c.other ? 'meet' : c.home === null && daysFrom(c.day, today) > RULES.oldDays ? 'old' : !fit ? 'two' : c.old ? 'strength' : !c.mixed ? 'mix' : fits(known) ? null : known >= band[1] ? 'grown' : 'light';
  const face: Face = !c.woke ? 'sleep' : c.open === 'call' || c.open === 'nobody' ? c.open : c.other ? 'stop' : !c.setAt ? (k.old && !c.old ? 'bin' : 'none') : c.before ? 'already' : c.given ? 'given' : c.home === null ? (c.open === 'help' || c.open === 'cant' || c.open === 'far' ? c.open : 'weigh') : c.open === 'far' ? 'far' : out ? 'ended' : c.open === 'see' || c.open === 'again' ? c.open : 'hold';
  return { c, k, id, ml, size, fit, band, stop, known, /** the line exists */ set: !!c.setAt && !stop, /** it can be seen at home */ line: !!c.setAt && !out && c.home !== null && !c.before, /** what the clock on the phone says */ clock: !c.woke && !s.day ? STORY.desk[1] : c.given || c.before ? (c.given ?? c.before)!.at : clock, today, face, fits, grown };
}
export type Look = ReturnType<typeof look>;
/** on the desk it is the afternoon until something happens at home */
export const deskClock = (s: State) => (s.day ? look(s).clock : STORY.desk[1]);
/** the pharmacy has to do something first: these stand at the top of the list */
export const urgent = (s: State, id: Id) => { const l = look(s, id); return l.stop === 'grown' || l.stop === 'light' || l.stop === 'meet' || l.c.open === 'call'; };

const NAMES: Partial<Record<Face, Moment>> = { sleep: 'milli-1-set', none: 'milli-1-set', weigh: 'milli-2-weigh', hold: 'milli-3-hold', given: 'milli-4-given', ended: 'milli-5-ended' };
const reached = (s: State): Moment => (s.wrong ? (s.c.mia.given ? 'milli-6-yes' : s.c.mia.other ? 'milli-6-no' : 'milli-6-wrong') : s.at.startsWith('milli-5') ? 'milli-5-free' : s.who === 'mia' ? NAMES[look(s).face] ?? s.at : s.at);

export function createRoom(patch?: (s: State) => State) {
  let s = start(); if (patch) s = patch(s); const subs = new Set<() => void>(), timers = new Set<number>();
  const put = (n: State) => { s = n; subs.forEach((f) => f()); };
  /** a hand has done something */
  const hand = (n: State) => { const m = { ...n, hand: s.hand + 1 }; put({ ...m, at: reached(m) }); };
  const edit = (id: Id, p: Partial<Case>, more?: Partial<State>): State => ({ ...s, ...more, c: { ...s.c, [id]: { ...s.c[id], ...p } } });
  const say = (n: State, by: 'desk' | 'home', t: string): State => ({ ...n, said: { by, t, n: s.said.n + 1 } });
  const wait = (ms: number, f: () => void) => { const t = window.setTimeout(() => { timers.delete(t); f(); }, ms); timers.add(t); };
  const hush = () => { timers.forEach(clearTimeout); timers.clear(); };
  const night = () => ({ day: Math.max(1, s.day) as 1 | 2 });
  /** what always holds when the desk changes an order: the line is gone until it is set again */
  const LOOSE: Partial<Case> = { setAt: null, news: null, open: null, tries: 0, other: false };
  const desk = {
    choose: (id: Id) => hand({ ...s, who: id }),
    bottle: (b: number) => { const c = s.c[s.who]; if (b === c.bottle) return; const ml = mlOf(c.mg, b), had = !!c.setAt; hand(say(edit(s.who, { ...LOOSE, bottle: b, size: null, own: ml, other: c.other && sizeOf(ml) === sizeOf(mlOf(c.mg, c.bottle)) }), 'desk', `${n1(ml)} millilitres.${had ? ' The old line is gone.' : ''}`)); },
    size: (n: Size) => { if (n !== look(s).size) hand(edit(s.who, { ...LOOSE, size: n })); },
    /** never grey: whoever presses it while something stops it hears why */
    set: () => {
      const home = homeOf(s.who), l = look(s), bad = home.find((id) => look(s, id).stop); if (l.stop || bad) { put(say({ ...s, who: l.stop ? s.who : bad!, hint: s.hint + 1 }, 'desk', '')); return; }
      const next = home.find((id) => id !== s.who && !s.c[id].seen && !s.c[id].setAt); if (next) { hand(say({ ...edit(s.who, { seen: true }), who: next }, 'desk', `Now ${first(next)}.`)); return; }
      const c = { ...s.c }, at = deskClock(s); for (const id of home) c[id] = { ...c[id], setAt: at, woke: true, news: null, own: look(s, id).ml, before: c[id].given ?? c[id].before, given: null, open: null, tries: 0 };
      hand(say({ ...s, c }, 'desk', home.map((id) => `Line set at ${n1(look(s, id).ml)} millilitres${home.length > 1 ? ` for ${first(id)}` : ''}.`).join(' ')));
    },
    undo: () => { const c = { ...s.c }; for (const id of homeOf(s.who)) c[id] = { ...c[id], ...LOOSE, seen: false }; hand(say({ ...s, c }, 'desk', 'The line is taken back.')); },
    doctor: () => {
      const id = s.who; if (s.c[id].wait) return; hand(say(edit(id, { wait: 'doctor', news: null }), 'desk', 'The doctor has been asked.'));
      wait(1200, () => { const l = look(s, id), b = bandFor(l.known) ?? l.band, same = b[2] === l.c.mg; put(say(edit(id, same ? { wait: null, news: 'same' } : { ...LOOSE, wait: null, news: 'new', mg: b[2], size: null, own: mlOf(b[2], l.c.bottle), kg: l.known, day: l.c.home === null ? l.c.day : l.today }), 'desk', same ? 'The order stays.' : `New order: ${b[2]} milligrams.`)); });
    },
    /** what repairs a stop, at the same place */
    weight: () => { const id = s.who; if (s.c[id].wait) return; hand(edit(id, { wait: 'weight' })); wait(1200, () => { const kg = KIDS[id].today ?? KIDS[id].tonight; put(say(edit(id, { wait: null, kg, day: look(s, id).today }), 'desk', `${n1(kg)} kilograms, today.`)); }); },
    strength: () => hand(say(edit(s.who, { old: false, woke: true }), 'desk', 'The old line has ended.')),
    mix: () => hand(say(edit(s.who, { mixed: true }), 'desk', 'Mixed.')),
    syringe: () => hand(say(edit(s.who, { ...LOOSE, own: look(s).ml }), 'desk', 'A new syringe is on its way.')),
  };
  const home = {
    /** compared with what the pharmacy knows, so a slip is put right in one go. `sure` = a step of minus or plus */
    weigh: (kg: number, sure?: boolean) => {
      const c = s.c[s.who], v = Math.round(kg * 10) / 10; if (!sure && Math.abs(v - c.kg) / c.kg > RULES.far && c.far !== v) { hand(say(edit(s.who, { far: v, open: 'far' }), 'home', 'That is far from last time. Type it again.')); return; }
      const n = edit(s.who, { home: v, open: null, far: null }, night()), l = look(n), name = first(s.who); hand(say(n, 'home', l.stop ? `No line for ${n1(v)} kilograms. ${l.stop === 'grown' && l.grown ? `${name} has grown. ` : ''}The pharmacy knows.` : `${n1(v)} kilograms. The line is there.`));
    },
    open: (o: Case['open']) => hand(edit(s.who, { open: o, far: null })),
    own: (ml: number) => hand(edit(s.who, { own: ml })),
    meet: () => { const l = look(s); hand(say(edit(s.who, { given: { ml: l.ml, at: plus(l.clock, STORY.takes) }, open: null }), 'home', `${s.wrong ? '' : 'The lines meet. '}Given, ${plus(l.clock, STORY.takes)}.`)); if (s.wrong) wait(1000, () => put({ ...s, broke: true })); },
    /** once: try again. Twice, or another syringe: nobody gives anything */
    dont: () => { const c = s.c[s.who]; if (s.wrong || c.tries) home.end(); else hand(edit(s.who, { open: 'see' })); },
    see: () => hand(say(edit(s.who, { open: 'again', tries: 1 }), 'home', 'Empty it back and fill it up to your golden mark.')),
    end: () => hand(say(edit(s.who, { other: true, setAt: null, open: null }), 'home', 'The lines don’t meet. The pharmacy knows.')),
    call: () => { const id = s.who; hand(say(edit(id, { open: 'call' }, night()), 'home', 'Calling the pharmacy on duty.')); wait(8000, () => { if (s.c[id].open === 'call') put(say(edit(id, { open: 'nobody' }), 'home', 'Nobody answers. Call 116 117, day and night.')); }); },
  };
  /** the page leads: exactly this moment, for Mia. What was done for the other children stays */
  const go = (m: Moment) => {
    if (s.at === m) return; hush(); const i = MOMENTS.indexOf(m), base = { ...fresh('mia'), seen: false }, on: Case = { ...base, setAt: STORY.desk[1], woke: true }, ml = on.own, given = { ml, at: plus(STORY.night[1], STORY.takes) }, wrong = i > 5;
    const mia: Case = i === 0 ? base : i === 1 ? on : i === 2 || wrong ? { ...on, home: STORY.kg, own: wrong ? OLD_ML : ml } : i === 3 ? { ...on, home: STORY.kg, given } : { ...on, home: STORY.grown };
    if (m === 'milli-5-free') { put({ ...s, at: m }); return; }
    /* half a year later: other nights, other weights. The orders on the desk are of that day */
    const day = (i < 2 ? 0 : i === 4 ? 2 : 1) as State['day'], c = Object.fromEntries(Object.entries(s.c).map(([id, k]) => [id, { ...k, wait: null }])) as State['c'], gap = daysFrom(STORY.desk[0], STORY.later[0]); if ((day === 2) !== (s.day === 2)) for (const id of Object.keys(c) as Id[]) if (id !== 'mia') c[id] = { ...c[id], day: later(c[id].day, day === 2 ? gap : -gap), home: null, given: null, before: null, open: null, own: look(s, id).ml };
    c.mia = mia; put({ ...s, who: 'mia', day, c, wrong, broke: false, at: m, said: i === 4 ? { by: 'home', t: `No line for ${n1(STORY.grown)} kilograms. Mia has grown. The pharmacy knows.`, n: s.said.n + 1 } : s.said });
  };
  return { get: () => s, sub: (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; }, go, desk, home, /** the connection is gone, or back */ net: (on: boolean) => put({ ...s, net: on }), /** everything as in the beginning */ reset: () => { hush(); put({ ...start(), at: 'milli-1-set', said: s.said }); } };
}
export type Room = ReturnType<typeof createRoom>;
/** the room of the page. The last window makes its own */
export const room = createRoom();
export const useRoom = (r: Room = room) => useSyncExternalStore(r.sub, r.get, r.get);
/** `at` from outside leads, a hand answers with `onAt` */
export function useAt(r: Room, s: State, at?: string, onAt?: (name: string) => void) {
  const f = useRef(onAt), n = useRef(s.hand); f.current = onAt;
  useEffect(() => { if (at && (MOMENTS as readonly string[]).includes(at)) r.go(at as Moment); }, [r, at]);
  useEffect(() => { if (s.hand !== n.current) { n.current = s.hand; f.current?.(s.at); } }, [s]);
}
/** how many homes still wait for a line */
export const waiting = (s: State) => HOMES.filter((h) => h.some((id) => !look(s, id).set)).length;
/** what is left of the line between the two screens and beside them: for the page, which draws those pieces */
export function between(s: State) { const l = look(s), on = l.set || (l.c.setAt !== null && !l.stop); return { /** it leaves the desk and reaches the phone */ out: on && s.net && !s.broke, /** it comes in from the other side: the real syringe */ back: l.line && !s.broke && (l.face === 'hold' || l.face === 'again' || l.face === 'see' || l.face === 'given'), /** how much higher or lower, in ml */ off: l.c.own - l.ml }; }
