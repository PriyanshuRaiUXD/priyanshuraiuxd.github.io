/* The sums behind every number on the screen: research/proto/nexuspm-model.mjs with types, nothing else is different (research/tries/nexuspm-check.mjs compares
   the two). Made-up people and days. Day 1 = Monday, 11 January 2027, only working days are counted. No library.
   A desk = its projects in the order in which this person works on them. */
export type Desk = [project: string, days: number][];
export type Desks = Record<string, Desk>;
/** first possible day of a project, and days on which this person isn't there: so many from today on, or [first, last] */
export interface Rule { before?: Record<string, number>; away?: number | [number, number] }
export type Rules = Record<string, Rule>;
type Promise_ = (p: string) => number;
type Days = Record<string, number>;

/** project: [promised day, who leads it] */
export const PROJECTS: Record<string, [number, string]> = { Orion: [10, 'Alex'], Phoenix: [10, 'Tom'], Perseus: [8, 'Nina'], Vega: [20, 'Ruth'], Lyra: [15, 'Omar'], Cygnus: [15, 'Paula'], Altair: [15, 'Jan'], Draco: [10, 'Eva'], Corvus: [10, 'Kemal'], Hydra: [15, 'Lena'], Pavo: [15, 'Ole'], Indus: [15, 'Marta'] };
export const NAMES = Object.keys(PROJECTS), promised: Promise_ = (p) => PROJECTS[p]![0];
export const DESKS: Desks = Object.fromEntries('David Phoenix5 Lyra5 Orion5,Sofia Vega7 Orion7,Mei Lyra6 Orion6,Emre Vega6 Orion4 Hydra4,Felix Orion10,Birgit Orion7 Cygnus7,Laura Orion5 Phoenix5 Vega4,Samantha Orion5 Phoenix5,Hanna Orion4 Hydra4 Pavo5,Leonie Phoenix6 Perseus6,Jonas Vega4 Perseus4,Petra Perseus5,Ines Perseus4 Lyra3 Cygnus4 Vega4,Mira Phoenix8,Tobias Phoenix4 Hydra3 Vega4 Lyra4,Katrin Lyra4 Cygnus4,Pawel Altair5 Vega4 Indus4,Aylin Corvus7 Vega7,Nadia Cygnus6 Pavo6,Henrik Pavo7 Vega7,Lukas Vega4 Hydra3 Altair3,Marek Altair7 Pavo7,Amir Cygnus4 Vega3 Altair3,Viktor Altair6 Vega6,Dario Corvus6 Hydra6,Greta Altair4 Vega4,Stefan Vega8,Olga Lyra8,Rahul Cygnus7,Jule Altair12,Carsten Draco10,Elif Corvus7,Moritz Hydra10,Nils Pavo8,Zoe Indus7,Bernd Cygnus11,Clara Draco9,Igor Vega6,Anke Indus12,Timo Lyra5'
  .split(',').map((t) => { const [who, ...l] = t.split(' '); return [who!, l.map((x) => [x.replace(/\d+/, ''), +x.replace(/\D+/, '')])]; }));

/** what lies on a desk, day by day. Whoever can't start the first project yet goes on with the next one: that is why a block may be split */
export function days(desk: Desk, rule: Rule = {}): (string | null)[] {
  const left = desk.map(([p, d]) => [p, d] as [string, number]), out: (string | null)[] = [], { before = {}, away = 0 } = rule, [gone, back] = Array.isArray(away) ? away : [1, away];
  for (let day = 1; left.some((x) => x[1] > 0) && day < 99; day++) { const x = day >= gone && day <= back ? null : left.find(([p, d]) => d > 0 && (before[p] ?? 1) <= day); out.push(x ? x[0] : null); if (x) x[1]--; }
  return out;
}
/** the same as blocks to draw: [project, first day, last day] */
export type Block = [project: string, from: number, to: number];
export const blocks = (desk: Desk, rule?: Rule) => days(desk, rule).reduce<Block[]>((o, p, i) => { const l = o.at(-1); if (p && l && l[0] === p && l[2] === i) l[2] = i + 1; else if (p) o.push([p, i + 1, i + 1]); return o; }, []);
export const endOn = (desk: Desk, p: string, rule?: Rule) => days(desk, rule).lastIndexOf(p) + 1;
export const team = (desks: Desks, p: string) => Object.keys(desks).filter((n) => desks[n]!.some((x) => x[0] === p));
/** a project is done when the last of its people is done with it */
export const done = (desks: Desks, rules: Rules = {}) => { const e: Days = {}; for (const n in desks) for (const [p] of desks[n]!) e[p] = Math.max(e[p] ?? 0, endOn(desks[n]!, p, rules[n])); return e; };
/** pull the line of one project to a day: on every desk where it ends later it moves up, one place at a time and only as far as needed */
export function pull(desks: Desks, p: string, day: number, rules: Rules = {}) {
  const next: Desks = {}, moved: string[] = [];
  for (const n in desks) { const l = [...desks[n]!]; let i = l.findIndex((x) => x[0] === p);
    while (i > 0 && endOn(l, p, rules[n]) > day) { [l[i - 1], l[i]] = [l[i]!, l[i - 1]!]; i--; }
    if (l.some((x, k) => x !== desks[n]![k])) moved.push(n); next[n] = l; }
  return { desks: next, moved };
}
/** the days at which the line catches while one pulls: [day, desks that have changed, {project: days later}, projects that miss their promise by] */
export type Stop = [day: number, moved: string[], later: Days, missed: Days];
export function stops(desks: Desks, p: string, rules: Rules = {}, promise: Promise_ = promised): Stop[] {
  const now = done(desks, rules), out: Stop[] = [[now[p]!, [], {}, {}]];
  for (let day = now[p]! - 1; day > 0; day--) { const a = pull(desks, p, day, rules), e = done(a.desks, rules); if (e[p]! >= out.at(-1)![0]) continue; const later: Days = {}, missed: Days = {}; for (const q of NAMES) { if (e[q]! > now[q]!) later[q] = e[q]! - now[q]!; if (e[q]! > now[q]! && e[q]! > promise(q)) missed[q] = e[q]! - promise(q); } out.push([e[p]!, a.moved, later, missed]); }
  return out;
}
/** loop B: one list for the whole company, every desk is put into its order */
export function sortBy(list: string[], desks: Desks = DESKS, rules: Rules = {}) {
  const next: Desks = {}, moved: string[] = [], now = done(desks, rules); for (const n in desks) { next[n] = [...desks[n]!].sort((a, b) => list.indexOf(a[0]) - list.indexOf(b[0])); if (next[n]!.some((x, k) => x !== desks[n]![k])) moved.push(n); }
  const e = done(next, rules), later: Days = {}; for (const q of NAMES) if (e[q]! > now[q]!) later[q] = e[q]! - now[q]!; return { desks: next, moved, later };
}
/** the first press in loop B takes this list, the same fourteen people as in the picture of the second idea. Every later press draws a list by lot, with Orion on top */
export const LIST14 = ['Orion', 'Phoenix', 'Cygnus', 'Indus', 'Corvus', 'Pavo', 'Hydra', 'Perseus', 'Lyra', 'Vega', 'Altair', 'Draco'];
/** loop A: the projects that can be done earlier while no other one gets later. Each one is tried alone */
export const free = (desks: Desks, rules: Rules = {}) => NAMES.filter((p) => stops(desks, p, rules).slice(1).some((x) => !Object.keys(x[2]).length));

const MONTH = ['January', 'February', 'March'], utc = (k: number) => new Date(Date.UTC(2027, 0, 11 + 7 * Math.floor((k - 1) / 5) + ((k - 1) % 5)));
export const date = (k: number, long = true) => { const d = utc(k), m = MONTH[d.getUTCMonth()] ?? 'later'; return `${d.getUTCDate()} ${long ? m : m.slice(0, 3)}`; };
export const weekday = (k: number) => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'][(k - 1) % 5]!;
/** "Mon 11" */
export const short = (k: number) => `${weekday(k).slice(0, 3)} ${utc(k).getUTCDate()}`;
const NTH = ['first', 'second', 'third', 'fourth'], NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export const word = (n: number) => NUM[n] ?? String(n), days_ = (n: number) => (n === 5 ? 'a week' : n === 10 ? 'two weeks' : `${n} working day${n === 1 ? '' : 's'}`), cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);
/** rows of a project, the latest on top. This order is kept while somebody pulls, asks and waits for answers */
export const rows = (desks: Desks, p: string, rules: Rules = {}) => team(desks, p).sort((a, b) => endOn(desks[b]!, p, rules[b]) - endOn(desks[a]!, p, rules[a]) || desks[b]!.findIndex((x) => x[0] === p) - desks[a]!.findIndex((x) => x[0] === p));
/** EVERY sentence with a name, a day or a number in it comes from here, none is typed into the screen */
export const say = {
  late: (p: string, n: number) => `${p}, ${days_(n)} late`,
  promise: (day: number) => `promised ${date(day)}`,
  rest(desks: Desks, p: string, rules: Rules = {}, promise = promised) { const late = done(desks, rules)[p]! - promise(p); if (late <= 0) return `${p} is on time.`; const who = rows(desks, p, rules)[0]!, at = desks[who]!.findIndex((x) => x[0] === p); return at ? `${p} comes ${NTH[at]} on ${who}’s desk.` : `${p} takes ${word(desks[who]![0]![1])} days on ${who}’s desk.`; },
  day(desks: Desks, p: string, rules: Rules = {}, promise = promised) { const k = done(desks, rules)[p]!, n = k - promise(p); return `${p}: ${date(k)}, ${n > 0 ? days_(n) + ' late' : n < 0 ? days_(-n) + ' early' : 'as promised'}.`; },
  sorted(moved: string[], later: Days) { const l = Object.keys(later); return `${moved.length} desks change, and ${!l.length ? 'no other project gets' : l.length === 1 ? `${l[0]} gets` : l.length === 2 ? `${l.join(' and ')} get` : `${word(l.length)} projects get`} later.`; },
  lot: (n: number) => (n > 1 ? `In this draw, any one of ${n} projects can be done earlier, and no other gets later.` : n ? 'In this draw, one project can be done earlier, and no other gets later.' : 'In this draw, no project can be done earlier without making another one later.'),
  away: (who: string, from: number, to: number) => `${who} is away ${weekday(from)} to ${weekday(to)}`,
  cost(moved: string[], later: Days, promise = promised, end: Days = {}) { const l = Object.entries(later); return `${cap(word(moved.length))} desk${moved.length === 1 ? ' changes' : 's change'}, ${l.length ? l.map(([q, n]) => `${q} gets ${days_(n)} later${end[q]! > promise(q) ? '' : ' and stays on time'}`).join(', ') : 'no other project gets later'}.`; },
  ask: (moved: string[]) => `Ask ${moved.length === 1 ? moved[0] : 'the ' + word(moved.length)}`,
  stuck(desks: Desks, p: string) { const who = rows(pull(desks, p, 1).desks, p)[0]!; return `Further isn’t possible: ${p} takes ${word(desks[who]!.find((x) => x[0] === p)![1])} days on ${who}’s desk.`; },
  agreed: (spare: number) => `Agreed, with ${spare ? days_(spare) : 'no day'} to spare.`,
  others: (n: number) => `${n} others`, question: (p: string) => `Can ${p} come first?`,
};
