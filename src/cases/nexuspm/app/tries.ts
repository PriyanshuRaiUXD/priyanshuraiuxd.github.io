/* THE FOUR TRIES. The only place where they differ in words and numbers: what each one is called, how it breaks, what stands in a row on any day, every sentence that only the tries have.
   The functions are the upper half of research/proto/nexuspm-tries.mjs with types, the numbers come from ./bench.json, which that script takes out of the bench. research/tries/nexuspm-check.mjs compares both. */
import json from './bench.json';
import { date, DESKS, PROJECTS, promised, rows, word } from './data';

export type Version = 1 | 2 | 3 | 4;
/** [project, days of the plan, whose it was] */ export type Part = [project: string, days: number, was?: string];
/** day by day the project somebody worked on, null = ill */ export type Work = (string | null)[];
interface Bench {
  /** the future that is shown */ future: number; desks: Record<string, Record<string, Part[]>>; work: Record<string, Record<string, Work>>; said: Record<string, number>; came: Record<string, number>; of2000: Record<string, number>; calls: Record<string, [who: string, day: number, takes: string, leaves: string][]>; moves: [project: string, from: string, to: string][];
  other: { future: number; came: Record<string, number> }; months: { formula: number[]; number: number[] }; /** forty times "Again" */ learns: [came: number, said: number, true_: number, number: number][]; tool: { number: number; day: number; pulled: number; lastTen: number };
}
export const B = json as unknown as Bench;

/** 'race' is the choice after try 3: both answers over half a year */
export const TRIES = [
  { n: 1, name: 'takes work from full desks', head: 'My first tool takes work from full desks.', line: 'Petra gets Orion and has never heard of it. That was the first knot.', at: ['works', 'breaks'], hard: 'Petra falls ill, and nobody has told her what Orion is', said: B.said[1]!, came: B.came[1]! },
  { n: 2, name: 'a pull is a question', head: 'You pull, and three people say yes.', line: 'Emre gets a call, then falls ill. Orion comes on 2 February.', at: ['works', 'agreed', 'breaks'], hard: 'a telephone rings on Emre’s desk', said: B.said[2]!, came: B.came[2]! },
  { n: 3, name: 'one project waits', head: 'So one project waits: Orion, until 29 January.', line: 'On the 29th the crane comes and finds nothing to lift.', at: ['works', 'written', 'breaks', 'race'], hard: 'the crane comes on the day it was told', said: B.said[3]!, came: B.came[3]! },
  { n: 4, name: 'marks itself', head: 'Now the tool marks only itself: 8 of 10.', line: 'Ten of ten would be a bad mark: far too careful.', at: ['works', 'learns', 'holds', 'free'], hard: 'the same weeks, the same crane', said: B.said[4]!, came: B.came[4]! },
] as const;
export const CHOICE = {
  ask: 'What do you tell the customer now?',
  a: { button: 'The plan, plus illness and delays', line: 'Good from the first day, then slowly worse.', months: B.months.formula },
  b: { button: 'The plan, plus how wrong I usually am', line: 'It starts worse and leads from the second month.', months: B.months.number },
};

/** the nine rows. Try 1 lists the people as a score does, the fullest on top. From try 2 on they are the nine people of Orion */
const NINE = rows(DESKS, 'Orion'); export const ROWS: Record<Version, string[]> = { 1: ['David', 'Ines', 'Tobias', 'Sofia', 'Emre', 'Mei', 'Igor', 'Timo', 'Petra'], 2: NINE, 3: NINE, 4: NINE };
/** five weeks fit into the width in all tries: 11 January to 12 February */ export const SPAN = 25;
/** days until somebody knows a part that was handed on */ export const LEARN = 2;

/** a bar as it was lived: [project, first day, last day, first day after learning it] */ export type Bar = [project: string, from: number, to: number, knows?: number];
export interface Lived { bars: Bar[]; ill: [number, number][] }
/** ONE ROW, d DAYS LATER. What is over is what really happened, what is still to come is the plan as somebody would tell it today: what lies open goes on, then the others in their order,
    each with the days that are left of its plan, at least one. d = 0 is the plan alone, d = 25 the whole truth */
export function lived(desk: Part[], work: Work, d: number): Lived {
  const past = work.slice(0, d), did: Record<string, number> = {}, bars: Bar[] = [], ill: [number, number][] = [], add = (p: string, a: number, b: number) => { const l = bars.at(-1); if (l && l[0] === p && l[2] === a - 1) l[2] = b; else bars.push([p, a, b]); };
  past.forEach((p, i) => { if (p) { did[p] = (did[p] ?? 0) + 1; add(p, i + 1, i + 1); } else if (ill.at(-1)?.[1] === i) ill.at(-1)![1] = i + 1; else ill.push([i + 1, i + 1]); });
  const open = desk.filter(([p]) => work.indexOf(p, d) >= 0), last = past.findLast((p) => p), top = open.find(([p]) => p === last), next = top ? [top, ...open.filter((x) => x !== top)] : open;
  let day = d; for (const [p, plan] of next) { const left = Math.max(1, plan - (did[p] ?? 0)); add(p, day + 1, day + left); day += left; }
  for (const b of bars) { const x = desk.find((y) => y[0] === b[0] && y[2]); if (x && bars.find((y) => y[0] === b[0]) === b) b[3] = b[1] + LEARN; }
  return { bars, ill };
}
/** the last day of Orion in this row, 0 if this person has nothing to do with it */
export const lastOf = (row: Lived, p = 'Orion') => Math.max(0, ...row.bars.filter((b) => b[0] === p).map((b) => b[2]));
/** where the golden line runs beside this row: on the date that was said, and around whatever ends later */
export const lineAt = (row: Lived, said: number) => Math.max(said, lastOf(row));
/** the tool's own number: a date that didn't come true makes the next one two days later, one that did half a day earlier. `named` = the date the tool says for a day of the plan */
export const named = (plan: number, number: number, today = 0) => Math.max(today + 3, plan + Math.round(number));

/** EVERY sentence of the tries that data.ts doesn't have. Where both have one for the same moment, `say4` wins in try 4 */
const Cap = (t: string) => t[0]!.toUpperCase() + t.slice(1), many = (n: number, one: string, more: string) => `${Cap(word(n))} ${n === 1 ? one : more}`;
export const say = {
  blame: (who: string) => `Most critical: ${who}’s workload.`, hand: 'Reassign three tasks', puzzled: 'What is Orion?', strong: 'strong, 2025',
  missing: (n: number) => `${many(n, 'answer is', 'answers are')} missing.`,
  helps: (p: string, l: string[]) => `${p} would help ${l.slice(0, -1).join(', ')} and ${l.at(-1)}.`, wait: (p: string) => `${p} waits`, waits: (p: string, day: number) => `${p} waits until ${date(day)}.`, written: (p: string) => `Written by ${PROJECTS[p]![1]}, who leads ${p}.`, only: (p: string) => `Only ${PROJECTS[p]![1]} can write ${p}.`,
  pass: 'Let time pass', back: 'Back to Monday, 8:00', again: 'Again', rest: (n: number) => `And ${n} more`, projects: '11 projects',
  said: (day: number) => `said ${date(day)}`, came: (day: number) => `came ${date(day)}`,
};
/** true or not, one for each date the tool has named */ type Ticks = readonly unknown[];
export const say4 = {
  /** the tool about itself. `ticks` = its last ten dates */
  mark(ticks: Ticks) { const n = ticks.length, hits = ticks.filter(Boolean).length; return !n ? '' : n === 1 ? (hits ? 'My first date came true.' : 'My first date didn’t come true.') : n < 10 ? `${hits} of my ${n} dates came true.` : hits === 10 ? 'All of my last 10 dates came true, so the next ones are earlier.' : `${hits} of my last 10 dates came true.`; },
  dial: (ticks: Ticks) => (ticks.length < 10 ? '' : `${ticks.filter(Boolean).length} of 10`),
  /** the chosen project, with the date the tool believes in */ day: (p: string, day: number) => `${p}: ${date(day)}.`, label: (p: string, day: number) => `${p}, ${date(day)}`, promised: (p: string) => `Promised ${date(promised(p))}.`, desks: (n: number) => `${many(n, 'desk changes', 'desks change')}.`,
  /** a project that is on time and is pulled all the same: its date stays, the days before it get more */ keeps: (p: string) => `${p}: ${date(promised(p))}, as promised.`, spare: (n: number, d: number) => `${many(n, 'desk changes', 'desks change')}, and there ${d === 1 ? 'is one day' : `are ${word(d)} days`} to spare.`,
  stuck: (number: number) => `Further isn’t possible: my plans have been up to ${word(Math.round(number))} days too early.`, take: (day: number) => `Take ${date(day)} as the new date`, instead: (p: string, day: number) => `${p}, ${date(day)} instead of ${date(promised(p))}`,
  kept: (all: number, moved: number) => `${many(all - moved, 'keeps its date', 'keep their date')}, ${moved === 1 ? 'one has a new one' : `${word(moved)} have a new one`}.`,
  /** on the phone of whoever is asked */ wish: (p: string, n: number, day: number) => `${PROJECTS[p]![1]} asks. All ${word(n)} would be done by ${date(day)}.`, same: (p: string) => `${p}’s date doesn’t change.`, still: (p: string, day: number) => `${p} would still be done by ${date(day)}.`, moves: (p: string, day: number) => `${p} would move to ${date(day)}.`,
};
