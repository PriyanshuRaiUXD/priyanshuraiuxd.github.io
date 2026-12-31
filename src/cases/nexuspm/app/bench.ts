/* NEXUS PM, THE BENCH. An invented company, half a year: the prototype's forty people and twelve projects. Every four weeks each project has to deliver something again.
   People get ill, parts take longer, customers call. Every try meets the same people, parts, illnesses and calls, and people keep their habits in every try.
   This is the upper half of research/tries/nexuspm-bench.mjs with types, nothing else is different: research/tries/nexuspm-check.mjs runs both with the same dice and compares.
   Load it with import() where it is needed: nothing of it belongs to the first load. */
/* eslint-disable @typescript-eslint/no-explicit-any */
type Dice = () => number; type Roll = (...k: number[]) => number;
export interface Assumed { low: number; mid: number; high: number; /** the end that is worse for the design */ hard: string; why: string; source: string }
export type World = Record<keyof typeof ASSUME, number>;
interface Part { who: number; p: number; plan: number; second: boolean; left: number; stuck: number; a: number; b: number; job: number; did: number; thinks: number; end: number | null; from: number; moved?: boolean; back?: boolean }
interface Job { p: number; k: number; id: number; start: number; due: number; parts: Part[]; says?: number; was?: number; day: number; word: number; told: [number, number, number][]; stood: number; end: number | null; waits?: number; back?: boolean }
interface Named { j: Job; day: number; kind: number; looked?: boolean }
export interface Rule { name: string; quiet?: boolean; score?: { from: number; most: number }; line?: boolean; pull?: boolean; waits?: string; day?: string; further?: number; adds?: number; speaks?: number; marksTold?: boolean; on?: Record<string, any> }
/** what a person has to do: [project, days of plan, whose it was] */
export type Task = [project: string, days: number, was?: string]; export type Tasks = Record<string, Task[]>;
export interface Order { desks: Tasks; told?: string }
const a = (low: number, mid: number, high: number, hard: string, why: string, source = 'assumed'): Assumed => ({ low, mid, high, hard, why, source });
/** `hard`: the end that is worse for the design. The last four are settings of the tool, not of the world */
export const ASSUME = {
  load: a(.6, .65, .7, 'high', 'of the time of people in several projects is planned'),
  spare: a(4, 5, 6, 'low', 'days between the plan and the promised day, on average'),
  together: a(.5, .75, 1, 'high', 'projects that start on the same Monday'),
  chain: a(0, .5, 1, 'high', 'projects in which the second half of the team can only begin when the first half is done'),
  longer: a(.2, .4, .5, 'high', 'parts that take longer than planned', 'kinder than Buehler, Griffin, Ross 1994: 56 to 70 of 100 things took students longer than they had said'),
  much: a(.3, .4, .5, 'high', 'and by how much, on average'),
  shorter: a(0, .15, .3, 'low', 'parts that take less, by a fifth on average'),
  ill: a(.04, .06, .08, 'high', 'days on which somebody is ill', 'Destatis: 5.9 % in 2025'),
  stuck: a(.05, .1, .2, 'high', 'parts that can’t start in the first days'),
  dates: a(.2, .4, .6, 'low', 'new things put where their date belongs, the others anywhere'),
  word: a(.1, .25, .4, 'high', 'who is asked has already given another lead a word'),
  nice: a(.2, .4, .7, 'high', 'and says yes all the same'),
  sour: a(0, .2, .5, 'high', 'fewer go along after every favour that didn’t help, or when the same project waits again'),
  follow: a(.5, .8, .95, 'low', 'go along when the tool or somebody above changes their order'),
  head: a(0, .1, .3, 'high', 'per Monday: the head of a department says “not past me”, and nobody there goes along'),
  again: a(.25, .5, 1, 'high', 'days lost when something begun is laid aside'),
  learn: a(1, 2, 4, 'high', 'days until somebody else knows a part that was handed on'),
  tells: a(.05, .15, .4, 'low', 'per day: tells the tool that a part takes longer'),
  friday: a(.4, .6, .9, 'low', 'confirm their real order on the first Friday'),
  fade: a(.85, .93, 1, 'low', 'of those still do it a week later'),
  ease: a(0, .2, .5, 'high', 'hear of a later day and put the project behind everything else'),
  rush: a(0, .5, 1, 'high', 'leads who run round when their day comes close, with a tool or without'),
  close: a(3, 7, 10, 'high', 'days before the promised day on which they begin'),
  open: a(.4, .7, 1, 'low', 'leads who tell the customer at once. The others hope until the day has passed'),
  vague: a(3, 5, 10, 'high', 'days a lead without a tool adds after a missed day: “next week”'),
  calls: a(.05, .1, .2, 'high', 'per person and week: somebody calls, and another thing goes on top'),
  upset: a(.1, .3, .6, 'high', 'customers who hear a new day and call Dr. Voss, and the project goes on top everywhere'),
  angry: a(.3, .6, .9, 'high', 'the same, when they stood there and nothing came'),
  offer: a(.1, .35, .6, 'low', 'leads who write their own name on Monday, if they won’t be the next one again'),
  stretch: a(1, 1.2, 1.4, 'tool', 'the formula: days that a day of plan really takes'),
  helps: a(.1, .3, .6, 'tool', 'promises that must be won before anybody has to wait'),
  lost: a(.2, .3, .5, 'tool', 'below this chance the tool says that a day won’t hold'),
  sure: a(.7, .8, .9, 'tool', 'so many of its own days have to come true'),
};
/** the prototype's Monday: who has what, how many days, in the order in which they do it. And the promised days */
export const DESKS: Tasks = Object.fromEntries('David Phoenix5 Lyra5 Orion5,Sofia Vega7 Orion7,Mei Lyra6 Orion6,Emre Vega6 Orion4 Hydra4,Felix Orion10,Birgit Orion7 Cygnus7,Laura Orion5 Phoenix5 Vega4,Samantha Orion5 Phoenix5,Hanna Orion4 Hydra4 Pavo5,Leonie Phoenix6 Perseus6,Jonas Vega4 Perseus4,Petra Perseus5,Ines Perseus4 Lyra3 Cygnus4 Vega4,Mira Phoenix8,Tobias Phoenix4 Hydra3 Vega4 Lyra4,Katrin Lyra4 Cygnus4,Pawel Altair5 Vega4 Indus4,Aylin Corvus7 Vega7,Nadia Cygnus6 Pavo6,Henrik Pavo7 Vega7,Lukas Vega4 Hydra3 Altair3,Marek Altair7 Pavo7,Amir Cygnus4 Vega3 Altair3,Viktor Altair6 Vega6,Dario Corvus6 Hydra6,Greta Altair4 Vega4,Stefan Vega8,Olga Lyra8,Rahul Cygnus7,Jule Altair12,Carsten Draco10,Elif Corvus7,Moritz Hydra10,Nils Pavo8,Zoe Indus7,Bernd Cygnus11,Clara Draco9,Igor Vega6,Anke Indus12,Timo Lyra5'
  .split(',').map((t) => { const [who, ...l] = t.split(' '); return [who!, l.map((x) => [x.match(/\D+/)![0], +x.match(/\d+/)![0]] as Task)]; }));
export const PROMISED: Record<string, number> = { Orion: 10, Phoenix: 10, Perseus: 8, Vega: 20, Lyra: 15, Cygnus: 15, Altair: 15, Draco: 10, Corvus: 10, Hydra: 15, Pavo: 15, Indus: 15 };
export const NAMES = Object.keys(PROMISED), PEOPLE = Object.keys(DESKS);
const TEAM = NAMES.map((p) => PEOPLE.map((_, w) => w).filter((w) => DESKS[PEOPLE[w]].some((x) => x[0] === p)));
const DAYS = 130, END = DAYS + 40, ROUND = 20, NOTICE = 3, STEP = 2; // working days. A customer needs three days' notice

/** `score`: a part goes from the fullest desk to the emptiest. `line`: the tool shows the day on which the last of a team is done. `pull`: a late project asks for a better place.
    `waits`: on Monday one project goes to the end on all its desks, its lead writes the name into the gap. `day`: how the tool finds a new day. Without it, it reads the plan. 'formula': it counts illness and longer parts. 'number': the plan and one number, which moves with every day of its own that comes true or doesn't */
export const NOTHING: Rule = { name: 'Nobody does anything', quiet: true }, TODAY: Rule = { name: 'Today, without a tool' };
export const TRIES: Rule[] = [
  { name: 'A score counts the days', score: { from: 10, most: 3 } },
  { name: 'A pull is a question', line: true, pull: true },
  { name: 'One project waits', line: true, pull: true, waits: 'gap' },
  { name: 'The tool marks itself', line: true, pull: true, waits: 'gap', day: 'number' },
];
/** after try 3 the visitor chooses. The second one is try 4 */
export const CHOICE: Rule[] = [{ ...TRIES[2], name: 'Count illness and longer parts', day: 'formula' }, TRIES[3]];

export const dice = (n: number): Dice => () => { n = (n + 0x6D2B79F5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** the same question on the same day gets the same answer in every try */
const fate = (seed: number): Roll => (...k) => { let h = Math.imul(seed, 2654435761) | 0; for (const x of k) { h = Math.imul(h ^ (x + 0x9e3779b9), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); h ^= h >>> 16; } return (h >>> 0) / 4294967296; };
const real = (plan: number, r: Dice, A: World) => { const u = r(), v = r(); return Math.max(1, Math.round(plan * (u < A.longer ? 1 + 2 * A.much * v : u > 1 - A.shorter ? 1 - .4 * v : 1))); };
/** for every day: 0, or the day on which this person is back */
export const illness = (r: Dice, share: number, n: number) => { const g: number[] = Array(n + 9).fill(0); for (let d = 0; d < n; d++) if (r() < share / 3) { const k = 1 + Math.floor(r() * 5); g.fill(d + k, d, d + k); d += k; } return g; };
const put = <T>(l: T[], x: T, i: number) => { const m = l.filter((y) => y !== x); m.splice(i, 0, x); return m; }, up = (x: number, y: number) => x - y;

/** one day that didn't come true, or one that did: where does the tool's number go? */
const moved = (n: number, hit: unknown, A: World) => Math.max(0, n + (hit ? -STEP * (1 - A.sure) / A.sure : STEP));

export function world(seed: number, A: World, T = TEAM) {
  const r = dice(seed * 7919), pick = (n: number) => Math.floor(r() * n), jobs: Job[] = [], loud = pick(12);
  const need = PEOPLE.map((_, w) => { const mine = NAMES.map((_, p) => p).filter((p) => T[p].includes(w)); return Array.from({ length: 8 }, () => {
    const s = mine.map(() => .5 + r()), all = s.reduce((x, y) => x + y), t = ROUND * A.load * (.8 + .4 * r()) * (mine.length > 1 ? 1 : .7);
    return Object.fromEntries(mine.map((p, i) => [p, Math.max(2, Math.round(t * s[i] / all))])); }); });
  NAMES.forEach((_, p) => { const chain = r() < A.chain; for (let start = r() < A.together ? 0 : 5 * pick(4), k = 0; start < DAYS; start += ROUND, k++) {
    const parts = T[p].map((who, i) => { const plan = need[who][k][p]; return { who, p, plan, second: chain && i >= T[p].length / 2, left: real(plan, r, A), stuck: r() < A.stuck ? start + 1 + pick(5) : 0, a: r(), b: r() }; });
    const long = (s: boolean) => Math.max(0, ...parts.filter((x) => x.second === s).map((x) => x.plan));
    jobs.push({ p, k, id: p * 50 + k, start, due: start + long(false) + long(true) - 1 + pick(2 * A.spare + 1), parts } as Job);
  } });
  return { jobs, loud, nice: PEOPLE.map(() => r() < A.nice), ill: PEOPLE.map(() => illness(r, A.ill, END)), roll: fate(seed) };
}

/** half a year with one tool. `rule.on` holds what the losing versions do differently, see the lower half */
export function play(rule: Rule, { jobs: J0, loud, nice, ill, roll }: ReturnType<typeof world>, A: World) {
  const jobs: Job[] = J0.map((j, i) => ({ ...j, day: j.says ?? j.due, word: j.due, told: [], stood: 0, end: null, parts: j.parts.map((x) => ({ ...x, job: i, did: 0, thinks: x.plan, end: null, from: 0 })) }));
  const desk: Part[][] = PEOPLE.map(() => []), seen: Part[][] = PEOPLE.map(() => []), last: Part[] = [], had: Record<number, number> = {}, favours: { j: Job; w: number; over: Part[] }[] = [], names: [number, number, string][] = [], log: [day: number, project: number, delivery: number, what: string, day2?: number][] = [], count = NAMES.map(() => 0), on = rule.on ?? {}, sum = { asked: 0, handed: 0, wrong: 0, looked: 0, fromCustomers: 0, questions: 0 };
  let d = 0, open = -9, memo: Map<Part[], Map<Part, number>>, plans: Map<Part[], Map<Part, number>>; const forget = () => { memo = new Map(); plans = new Map(); }; forget(); // one desk is counted once a day
  const job = (x: Part) => jobs[x.job]!, live = () => jobs.filter((j) => j.start <= d && j.end === null), todo = (j: Job) => j.parts.filter((x) => x.end === null), tell = (w: number | string) => { seen[+w] = [...desk[+w]!]; };
  const free = (x: Part): boolean => x.stuck <= d && (!x.second || job(x).parts.every((y) => y.second || y.end !== null));

  /* THE PLAN: the order people have told the tool, and the days as planned. A project is done when the last of its people is */
  const ends = (l: Part[], w: number) => { let m = plans.get(l); if (!m) { let t = Math.max(d, ill[w][d]) - 1; plans.set(l, m = new Map(l.map((x) => [x, t = Math.max(t, x.from - 1) + x.thinks]))); } return m; };
  const endOf = (x: Part, D = seen) => ends(D[x.who], x.who).get(x)!, endsOn = (j: Job, D = seen) => Math.max(...j.parts.map((x) => x.end ?? endOf(x, D)));
  /* THE FORMULA: how likely is somebody done by then, if a day of plan takes 1.2 days, give or take? And the chance that nobody on the project fails */
  const luck = (days: number, plan: number) => 1 / (1 + Math.exp(-1.7 * (days - plan * A.stretch) / Math.sqrt(plan / 2)));
  const before = (l: Part[], w: number) => { let m = memo.get(l); if (!m) { let plan = 0; memo.set(l, m = new Map(l.map((y) => [y, plan = Math.max(plan, y.from - d) + y.thinks]))); } return m; };
  const chance = (j: Job, day: number, D = seen) => { let c = 1; for (const x of j.parts) if (x.end === null) c *= luck(day + 1 - Math.max(d, ill[x.who][d]), before(D[x.who], x.who).get(x)!); else if (x.end > day) return 0; return c; };
  const kept = (D: Part[][]) => live().reduce((s, j) => s + chance(j, j.day, D), 0), last_ = (j: Job) => { const D = [...seen]; for (const x of todo(j)) D[x.who] = put(D[x.who], x, 99); return D; };
  /* THE NUMBER: the tool looks at every day it has named. Not true: its next ones are two days later. True: half a day earlier. That comes to rest where 8 of 10 come true */
  const named: Named[] = [], number: Record<number, number> = {}, marks: [number, boolean, number][] = [], kind = (j: Job): number => on.kind?.(me, j) ?? 0;
  const check = () => { for (const x of named) if (!x.looked && (x.j.end !== null || x.day <= d)) { x.looked = true; const hit = x.j.end !== null && x.j.end <= x.day; if (rule.day === 'number') number[x.kind] = moved(number[x.kind] ?? 0, hit, A); marks.push([d, hit, number[x.kind] ?? 0]); } };
  const newDay = (j: Job) => { let k = d + NOTICE; if (rule.day === 'formula') { while (k < d + 90 && chance(j, k) < A.sure) k++; return k; } return Math.max(k, endsOn(j) + Math.round(rule.adds ?? on.adds?.(me, j) ?? (rule.day ? number[kind(j)] ?? 0 : 0))); };
  const holds = (j: Job, day: number) => (rule.day === 'formula' ? chance(j, day) >= A.lost : endsOn(j) + Math.round((rule.speaks ?? 0) * (number[kind(j)] ?? 0)) <= day);

  /* CALLS. Somebody wants this on top: David does it, and the tool mostly doesn't hear of it */
  const goes = (x: Part, share: number, n: number) => roll(x.who % 5, d, 40) >= A.head && roll(x.job, x.who, d, n) < share;
  const onTop = (x: Part, why: string) => { const w = x.who; if (desk[w][0] === x || on.call?.(me, x, why)) return; desk[w] = put(desk[w], x, 0); if (roll(w, d, 8) < A.tells) tell(w); };
  const fromAbove = (j: Job) => { sum.fromCustomers++; if (j.waits !== undefined) j.back = true; log.push([d, j.p, j.k, 'call']); for (const x of todo(j)) if (goes(x, A.follow, 32)) onTop(x, 'above'); };
  /* a customer hears a new day, in time or because they stood there and nothing came. Some of them call the top */
  const say = (j: Job, own: number, stood?: boolean) => { const day: number = on.say?.(me, j, own) ?? own; if (!stood && (day <= j.word || j.word - d < NOTICE)) return; const e = endsOn(j); j.told.push([d, day, todo(j).filter((x) => e - endOf(x, seen) <= 2).length]); named.push({ j, day: on.marksTold ? day : own, kind: kind(j) }); j.word = day; log.push([d, j.p, j.k, stood ? 'nothing came' : 'new day', day]); if (roll(j.id, d, 31) < (stood ? A.angry : A.upset)) fromAbove(j); };
  const write = (j: Job, day = newDay(j)) => { if (day > j.day) for (const x of todo(j)) if (roll(x.job, x.who, d, 33) < A.ease) desk[x.who] = put(desk[x.who], x, 99); j.day = day; say(j, day); };

  /* THE PULL. David is asked: can this come before that? A yes out of kindness changes nothing on the desk */
  const ask = (j: Job, x: Part, l: Part[]) => {
    const w = x.who, over = seen[w].slice(l.indexOf(x), seen[w].indexOf(x)), i = Math.min(...over.map((y) => desk[w].indexOf(y)).filter((k) => k >= 0)); sum.asked++; if (x.stuck > d) { x.from = Math.max(x.from, x.stuck); forget(); }
    const word = on.word ? on.word(me, x, over) : roll(x.job, w, d, 1) < A.word, late = favours.filter((f) => f.w === w && d > f.j.due && (f.j.end ?? d) > f.j.due).length;
    if ((word && !nice[w]) || roll(x.job, w, d, 11) > (1 - A.sour) ** late) return;
    if (!word && i < desk[w].indexOf(x)) desk[w] = put(desk[w], x, i); favours.push({ j, w, over }); seen[w] = l;
  };
  const pull = (j: Job) => { const goal = j.day - (rule.further ?? 0); for (const x of todo(j)) {
    const w = x.who; let l = seen[w], i = l.indexOf(x); while (i > 0 && ends(l, w).get(x)! > goal) l = put(l, x, --i); if (l === seen[w]) continue;
    const D = Object.assign([...seen], { [w]: l }), hurt = live().filter((q) => q !== j && endsOn(q) <= q.day && endsOn(q, D) > q.day), by = (q: Job) => endsOn(q, D) - q.day;
    if (hurt.length) { if (endsOn(j) - j.day <= Math.max(...hurt.map(by))) continue; for (const q of hurt) write(q, q.day + by(q)); } // no order keeps both: the smaller price waits
    ask(j, x, l); } };
  /* THE GAP. Whose waiting helps the others most? Nobody twice in a row. If nobody has written by Thursday, Dr. Voss does */
  const helpers = () => { const now = kept(seen); return live().filter((j) => j.waits === undefined && had[j.p] !== j.k - 1).map((j) => [kept(last_(j)) - now, j] as const).filter((x) => x[0] > A.helps).sort((x, y) => y[0] - x[0]).map((x) => x[1]); };
  const wait = (j: Job, by: string) => { const D = last_(j), go = A.follow * (1 - A.sour) ** count[j.p]++; for (const x of todo(j)) { seen[x.who] = D[x.who]; if (goes(x, go, 2)) desk[x.who] = put(desk[x.who], x, 99); } had[j.p] = j.k; j.day = j.waits = Math.max(newDay(j), j.day); names.push([d / 5 | 0, j.p, by]); log.push([d, j.p, j.k, 'waits', j.day]); say(j, j.day); };
  const handOn = () => { const full = seen.map((l) => l.reduce((s, x) => s + x.thinks, 0)), w = full.indexOf(Math.max(...full)), to = full.indexOf(Math.min(...full)), x = seen[w].filter((y) => !y.did && !y.moved).at(-1); if (!x || full[w] <= rule.score!.from) return;
    x.moved = true; if (roll(w % 5, d, 40) < A.head) return; sum.handed++; for (const D of [desk, seen]) { D[w] = D[w].filter((y) => y !== x); D[to] = [...D[to], x]; } x.who = to; x.left += A.learn; x.thinks += A.learn; };
  const me: Record<string, unknown> = { A, roll, desk, seen, sum, favours, loud, job, live, todo, tell, put, ends, endOf, endsOn, chance, kept, ask, goes, onTop, newDay, say, log, get d() { return d; } };

  for (; d < END; d++) {
    const day = d < DAYS ? d % 5 : -1, monday = day === 0; forget();
    for (const j of jobs) if (j.start === d) for (const x of j.parts) { // something new comes onto the desk
      const w = x.who, by = (l: Part[]) => { const i = l.findIndex((y) => job(y).day > j.day); return i < 0 ? l.length : i; }, i = x.a < A.dates ? by(desk[w]) : Math.floor(x.b * (desk[w].length + 1));
      desk[w] = put(desk[w], x, !i && desk[w][0]?.did ? 1 : i); seen[w] = put(seen[w], x, by(seen[w])); }
    if (d % 5 === 0) for (const j of live()) if (j.parts.at(-1)!.second) { // when can the second half of the team begin?
      const e = Math.max(...j.parts.filter((x) => !x.second).map((x) => x.end ?? d - 1 + Math.round((endOf(x, seen) - d + 1) * (rule.day === 'formula' ? A.stretch : 1)))) + 1; for (const x of j.parts) if (x.second) x.from = e; forget(); }
    if (on.start) for (const j of jobs) if (j.start === d) on.start(me, j);
    if (monday) {
      on.monday?.(me); if (rule.score) for (let i = 0; i < rule.score.most; i++) handOn();
      if (rule.pull) for (const j of live().sort((x, y) => x.day - y.day)) if (endsOn(j) > j.day - (rule.further ?? 0)) pull(j);
    }
    if (rule.waits && (monday || (day === 3 && open === d - 3))) { forget(); const l = helpers(), j = rule.waits === 'tool' || !monday ? l[0] : l.find((j) => roll(j.p, d, 4) < A.offer && !(on.never && j.p === loud)); if (j) wait(j, monday ? rule.waits : 'Dr. Voss'); else if (l.length) open = d; }
    if (monday) { forget();
      if (rule.line) for (const j of live()) if (roll(j.id, 30) < A.open && !holds(j, j.word)) write(j); // the tool says that a day won't hold, and most leads pass it on
      if (!rule.quiet) for (const j of live()) if (j.word - d < A.close && roll(j.p, 34) < A.rush && (!rule.line || !holds(j, j.word - 1))) { // some run round all the same
        for (const x of todo(j)) if (desk[x.who][0] !== x && free(x) && !on.call?.(me, x, 'lead')) { if (!rule.line) tell(x.who); ask(j, x, put(seen[x.who], x, 0)); }
        if (!rule.line && roll(j.id, 30) < A.open && endsOn(j) > j.word) write(j); }
      on.after?.(me);
    }
    if (day === 2) for (const w in desk) if (desk[w].length > 1 && roll(+w, d, 6) < A.calls) onTop(desk[w][1 + Math.floor(roll(+w, d, 7) * (desk[w].length - 1))], 'anybody');
    for (const w in desk) { // work
      const s = seen[w].find((y) => y.from <= d) ?? seen[w][0]; if (s) s.thinks = Math.max(1, s.thinks - 1); if (day === 3 && desk[w].length > 1) { sum.looked++; sum.wrong += +(desk[w][0] !== seen[w][0]); } if (ill[w][d]) continue;
      const x = desk[w].find(free), l: Part | undefined = last[w]; if (!x) continue;
      if (l && l !== x && l.end === null && !l.back) { l.left += A.again; l.back = true; } if (l !== x) x.back = false; last[w] = x; x.did++;
      if (--x.left <= 0) { x.end = d; for (const D of [desk, seen]) D[w] = D[w].filter((y) => y !== x); const j = job(x); if (!todo(j).length) { j.end = d; log.push([d, j.p, j.k, 'done']); } }
      else if (x.did >= x.plan / 2 && x.thinks < x.left && roll(+w, d, 9) < A.tells) x.thinks = Math.ceil(x.left);
    }
    if (day === 4 && !on.friday?.(me)) for (const w in desk) if (roll(+w, d, 10) < A.friday * A.fade ** (d / 5)) tell(w);
    check(); forget(); for (const j of live()) if (j.word === d) { j.stood++; const n = rule.line ? newDay(j) : d + A.vague; j.day = Math.max(j.day, n); say(j, n, true); } // the day is over, and nothing has come
  }
  const all = jobs.filter((j) => j.due < DAYS), end = (j: Job) => j.end ?? END, late = (j: Job) => Math.max(0, end(j) - j.due), of = <T>(l: T[], f: (x: T) => unknown) => (l.length ? 100 * l.filter(f).length / l.length : 0), mean = (l: number[]) => (l.length ? l.reduce((s, x) => s + x, 0) / l.length : 0);
  const warned = all.filter((j) => j.told[0] && j.told[0][0] <= j.due - NOTICE), days = all.flatMap((j) => j.told.map(([on, day, straight]) => ({ p: NAMES[j.p], on, day, end: end(j), true: end(j) <= day, straight }))).sort((x, y) => x.day - y.day), changed = all.filter((j) => j.told.length), waited = all.filter((j) => j.waits !== undefined), mine = favours.map((f) => f.j);
  return { deliveries: all.length, kept: of(all, (j) => !late(j)), in3: of(all, (j) => late(j) <= 3), in5: of(all, (j) => late(j) <= 5), days: mean(all.map(late)), weeks: 100 * mean(all.map((j) => Math.ceil(late(j) / 5))), worst: all.map(late).sort((x, y) => y - x)[all.length / 20 | 0],
    true: of(days, (x) => x.true), told: 100 * days.length / all.length, twice: of(all, (j) => j.told.length > 1), stood: 100 * mean(all.map((j) => j.stood)), silent: of(all, (j) => late(j) && !warned.includes(j)), falseAlarm: of(warned, (j) => !late(j)), careful: changed.map((j) => Math.max(0, j.word - end(j))).sort(up)[changed.length >> 1] ?? 0,
    asked: sum.asked, favours: favours.length, lateAll: of(mine, late), waits: names.length, most: Math.max(...count), voss: of(names, (x) => x[2] === 'Dr. Voss'), back: of(waited, (j) => j.back), waitTrue: of(waited, (j) => end(j) <= j.waits!), fromCustomers: sum.fromCustomers, wrong: 100 * sum.wrong / sum.looked, handed: sum.handed, questions: sum.questions, number: number[0] ?? 0, shift: mean(all.map((j) => j.due - (j.was ?? j.due))),
    loud: of(all.filter((j) => j.p === loud), (j) => !late(j)), each: all.map((j) => [j.id, late(j), mine.includes(j)]), said: days, marks, names, log };
}

/** what the score of try 1 does on one Monday: the last part of the fullest desk goes to the emptiest one, up to `most` times, and its new owner needs days to learn it. A part that was handed on remembers whose it was */
export function handedOn({ from, most }: { from: number; most: number }, learn = ASSUME.learn.mid) {
  const desks: Tasks = Object.fromEntries(PEOPLE.map((w) => [w, [...DESKS[w]]])), sum = (w: string) => desks[w].reduce((s, x) => s + x[1], 0), moves: [project: string, from: string, to: string][] = [];
  for (let i = 0; i < most; i++) { const full = PEOPLE.reduce((b, w) => (sum(w) > sum(b) ? w : b)), to = PEOPLE.reduce((b, w) => (sum(w) < sum(b) ? w : b)), x = desks[full].filter((y) => !y[2]).at(-1); if (!x || sum(full) <= from) break; desks[full] = desks[full].filter((y) => y !== x); desks[to] = [...desks[to], [x[0], x[1] + learn, full]]; moves.push([x[0], full, to]); }
  return { desks, moves };
}
/** THE HARD CASE, the same Monday in every try: the prototype's forty desks and three weeks of bad or good luck. `told`: this project's customer hears a new day on Monday, and may call on Wednesday */
const move = (who: string[], p: string, i: number) => (D: Tasks): Tasks => ({ ...D, ...Object.fromEntries(who.map((w) => [w, put(D[w], D[w].find((x) => x[0] === p)!, i)])) });
export const waiting = (p: string) => move(PEOPLE.filter((w) => DESKS[w].some((x) => x[0] === p)), p, 99)(DESKS), PULLED = move(['Sofia', 'Mei'], 'Orion', 0)(move(['David'], 'Orion', 1)(DESKS));
export const ORDERS: Record<string, Order> = { 'as it is': { desks: DESKS }, 'a score hands on': { desks: handedOn(TRIES[0].score!).desks }, 'Orion is pulled': { desks: PULLED }, 'Orion waits': { desks: waiting('Orion'), told: 'Orion' }, 'pulled, and a new day is told': { desks: PULLED, told: 'Orion' } };
export function future(seed: number, A: World, orders = ORDERS) {
  const r = dice(seed * 104729), luck: Record<string, { days: Record<string, number>; ill: number[]; call: number[]; goes: boolean }> = {}, ends: Record<string, Record<string, number>> = {}, work: Record<string, Record<string, (string | null)[]>> = {}, upset = r() < A.upset; for (const w of PEOPLE) luck[w] = { days: Object.fromEntries(DESKS[w].map(([p, n]) => [p, real(n, r, A)])), ill: illness(r, A.ill, 90), call: Array.from({ length: 18 }, () => (r() < A.calls ? r() : 0)), goes: r() < A.follow };
  for (const k in orders) { const { desks, told } = orders[k], e: Record<string, number> = ends[k] = {}, days: Record<string, (string | null)[]> = work[k] = {}; for (const w of PEOPLE) { const L = luck[w]; let l = desks[w].map(([p, , was]) => ({ p, left: was ? luck[was].days[p] + A.learn : L.days[p] }) as { p: string; left: number; back?: boolean }), last: { p: string; left: number; back?: boolean } | undefined; days[w] = [];
    for (let d = 0; l.length && d < 90; d++) {
      const top = d === 2 && told && upset && L.goes && l.find((y) => y.p === told); if (top) l = put(l, top, 0); if (d % 5 === 2 && L.call[d / 5 | 0]) l = put(l, l[Math.min(l.length - 1, 1 + Math.floor(L.call[d / 5 | 0] * (l.length - 1)))], 0);
      if (L.ill[d]) { days[w].push(null); continue; } const x = l[0]; if (last && last !== x && last.left > 0 && !last.back) { last.left += A.again; last.back = true; } last = x; days[w].push(x.p); if (--x.left <= 0) { l = l.slice(1); e[x.p] = Math.max(e[x.p] ?? 0, d + 1); } } } }
  return { ends, work, upset };
}
/** try 4 on this Monday, again and again: Orion waits, the tool names a day, the weeks pass, the number moves. [really done on, day named, true, number afterwards] */
export function again(n: number, A: World, from = 1, start = 0) { let m = start; return Array.from({ length: n }, (_, i) => { const end = future(from + i, A, { x: ORDERS['Orion waits'] }).ends.x.Orion, day = 15 + Math.round(m), hit = end <= day; m = moved(m, hit, A); return [end, day, hit, m]; }); }
export const keptIn = (e: Record<string, number>) => NAMES.filter((p) => e[p] <= PROMISED[p]).length;

/** Everything once, for the page. `said` holds every new day a customer heard, and if it came true. `log` what happened to whom, in order: [day, project, which delivery, what, new day] */
export function run({ seed = 1, ...own }: { seed?: number } & Partial<World> = {}) {
  const A = Object.fromEntries(Object.entries(ASSUME).map(([k, v]) => [k, own[k as keyof World] ?? v.mid])) as World, W = world(seed, A), show = (t: Rule) => { const { each, ...o } = play(t, W, A); return { ...o, name: t.name, names: o.names.map(([w, p, by]) => [w, NAMES[p], by]), log: o.log.map(([d, p, ...x]) => [d, NAMES[p], ...x]) }; };
  return { nothing: show(NOTHING), tries: TRIES.map(show), choice: show(CHOICE[0]), monday: future(seed, A), again: again(40, A, seed * 1000) };
}
