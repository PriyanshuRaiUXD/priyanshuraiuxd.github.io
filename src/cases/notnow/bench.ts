/* NOT NOW, THE BENCH. An invented bank, half a year: 240 people pay honest bills to new names, crooks phone them.
   Every try meets the same people, bills and calls. The crook knows the app: he tries all his sentences and stays with the one that leaves him most.
   This is the upper half of research/tries/notnow-bench.mjs with types, nothing else. research/tries/notnow-check.mjs runs both and compares. */
type Hard = 'low' | 'high';
interface Assumed { low: number; mid: number; high: number; hard: Hard; why: string; source: string }
export type World = Record<keyof typeof ASSUME, number>;
export interface Say { say: string; calls?: boolean; euro?: boolean; parts?: number; names?: boolean; extra?: 'own' | 'shop'; single?: boolean; free?: boolean; passes?: boolean; shop?: boolean }
export interface Rule { name: string; ask: number; from?: number; sleeps?: number; face?: boolean; string?: number; pocket?: number; all?: boolean; once?: boolean; strict?: boolean; sum?: boolean; payer?: boolean; friend?: boolean; fixed?: number; seen?: boolean; when?: (p: Bill | Call, say?: Say) => boolean }
interface Bill { who: number; day: number; points: number; elif: number; firm: boolean; urgent: boolean; a: number; b: number; c: number; spare: number }
interface Call { who: number; day: number; trust: number; points: number; eur: number; phone: boolean; slow: boolean; a: number; b: number; c: number; tells: boolean; extra: number; wrong: number; face: number; spare: number }
interface Job { week: number; wrong: number; face: number; n: number; calls: Call[] }
type Weeks = { bills: Bill[]; jobs: Job[] }[];
/** one payment into a borrowed account: when it came, and what became of it on which day */
export interface Event { who: number | 'you'; day: number; eur: number; what: 'back' | 'gone' | 'stays' | 'closed'; when: number }
export interface Sum { people: number; euros: number; account: number | null; left: number }
export interface Result extends Sum { name: string; says: string; asked: number; lost: number; nights: number; looks: number; broken: number; robbed: number; stuck: number; elif: number; letter: Bill | null; best: number; all: Sum[] }
export type Scene = Record<'week' | 'alarm' | 'alarm, an account for each' | 'face' | 'face, the owner shows it' | 'four parts' | 'string' | 'string, an account for each', Event[]>;
const a = (low: number, mid: number, high: number, hard: Hard, why: string, source = 'assumed'): Assumed => ({ low, mid, high, hard, why, source });
/** `hard`: the end that is worse for the design */
export const ASSUME = {
  names: a(1, 2, 4, 'high', 'new names one person pays in a month'),
  dull: a(.01, .03, .08, 'high', 'attention lost with a needless question'),
  fresh: a(.03, .08, .15, 'low', 'attention that comes back in a week'),
  forgot: a(.02, .1, .4, 'high', 'honest payments that sleep and nobody wakes'),
  phone: a(.3, .5, .7, 'high', 'frauds with the crook on the phone'),
  coach: a(.25, .5, .75, 'high', 'stopped by the app, his voice brings them back'),
  morning: a(.2, .4, .7, 'high', 'believed him, still says yes at eight'),
  euro: a(.5, .8, .95, 'high', 'the same, for one euro'),
  dawn: a(.1, .2, .35, 'low', 'a victim sees it without help, per night'),
  slow: a(.15, .3, .5, 'high', 'victims who believe him for months'),
  late: a(.005, .02, .04, 'low', 'of these: see it, per night'),
  tells: a(.35, .56, .75, 'low', 'tells the bank', 'PSR survey, UK 2025'),
  look: a(1, 2, 7, 'high', 'days until the bank has looked'),
  wrong: a(.03, .1, .3, 'high', 'looks after which the crook is believed'),
  payers: a(2, 5, 10, 'low', 'people who pay into one borrowed account'),
  price: a(200, 500, 2000, 'low', 'euros he pays for a borrowed account'),
  hide: a(10, 20, 30, 'high', 'points less strange: a part of it, or a real shop'),
  again: a(0, 10, 20, 'low', 'points more strange: another new name next day'),
  own: a(.3, .5, .8, 'high', 'believers who open an account for him'),
  shop: a(.1, .3, .6, 'high', 'believers who pay a real shop for him'),
  resale: a(.4, .6, .8, 'high', 'what the goods bring him'),
  face: a(.1, .3, .7, 'low', 'account owners who don’t show their face'),
  shy: a(.05, .15, .4, 'high', 'honest people who don’t, for one bill'),
  urgent: a(.05, .1, .2, 'high', 'honest payments that have to count today'),
  wary: a(.2, .5, .8, 'high', 'of these: no deal against sleeping money'),
  onward: a(.02, .05, .15, 'high', 'need this very money for a new name in 30 days'),
  same: a(.2, .5, .8, 'high', 'false alarms that always meet the same people'),
};
/** the study (CeDEx 2023-08): who pays the crook with the usual and with another main button, which honest payments stop there */
const STUDY = { usual: .22, other: .04, away: 15 / 65 };
/** our invented day: 9 crooks (points, euros), and how many of 1,191 honest payments the AI gives 3, 4, 5 ... 85 points */
const CROOKS: readonly (readonly [number, number])[] = [[58, 50], [69, 4100], [73, 990], [76, 1420], [79, 1850], [83, 6200], [86, 3900], [90, 7450], [93, 9800]];
const HONEST = [15, 11, 12, 17, 20, 19, 16, 23, 25, 22, 21, 26, 34, 19, 25, 25, 27, 28, 23, 31, 30, 28, 22, 28, 20, 28, 22, 30, 18, 24, 19, 30, 19, 19, 17, 23, 19, 24, 28, 20, 16, 17, 16, 9, 16, 10, 17, 13, 12, 12, 14, 9, 7, 6, 11, 8, 6, 5, 9, 6, 1, 6, 1, 8, 8, 3, 2, 2, 4, 2, 3, 2, 4, 3, 3, 4, 3, 0, 0, 3, 1, 1, 1];
const PEOPLE = 240, WEEKS = 26, JOBS = 5;

/** what he can say. `calls`: he phones every day until he has the money. `extra`: only some go that far. `single`: an account for each person. `free`: he needs no borrowed account. `passes`: a face doesn't stop it */
export const SAYS: readonly Say[] = [
  { say: 'Press the small one.' },
  { say: 'I will call you every day.', calls: true },
  { say: 'One euro first. Say yes tomorrow.', calls: true, euro: true },
  { say: 'Send it in four parts.', calls: true, parts: 4 },
  { say: 'Send it to four names.', calls: true, parts: 4, names: true },
  { say: 'Open an account in your own name.', calls: true, extra: 'own', single: true, free: true, passes: true },
  { say: 'Pay this shop. I collect it there.', calls: true, extra: 'shop', shop: true, free: true, passes: true },
  { say: '(a borrowed account for each person)', calls: true, single: true },
  { say: '(an owner who shows his face)', calls: true, passes: true },
];

/** `ask`: from this number on Not now is the big button, and the app asks again at eight.
    `from`: from this number on something happens at the other end. The money `sleeps` for days, or until a `face` wakes it.
    Or it is there and tied to a `string`: so many days for every point above `from`, with a `pocket` of euros a day.
    `all`: one alarm counts for everybody who paid into the account.
    Only in versions that lost: `once` it never asks again, `strict` one yes makes nobody known, `sum` 30 days are added up, `payer` lets him in, `friend` the string ends at the first account, `fixed` the same days for all, `seen` the shop sees the string, `when` asks only then. */
export const NOW: Rule = { name: 'Today, the usual button', ask: 101 };
export const TRIES: readonly Rule[] = [
  { name: 'Every new name sleeps', ask: 0 },
  { name: 'An AI gives a number', ask: 70 },
  { name: 'It sleeps at his end', ask: 70, from: 70, sleeps: 7 },
  { name: 'It comes on a string', ask: 70, from: 40, string: 1, pocket: 50, all: true },
];
/** two honest repairs of try 3. The visitor chooses one */
export const CHOICE: readonly Rule[] = [
  { name: 'One alarm counts for all', ask: 70, from: 70, sleeps: 7, all: true },
  { name: 'Only a face wakes it', ask: 70, from: 70, face: true },
];
/** for how many days something happens to a payment with so many points */
export const days = (rule: Rule, points: number): number => (rule.fixed ?? (rule.string ? Math.max(1, Math.round(rule.string * (points - rule.from!))) : rule.sleeps!));
/** the visitor's own payment: 4,500 euros to S. Reimann. In the scene it takes the place of the first one who noticed. Her days and her luck stay */
export const YOU = { points: 88, eur: 4500 };
/** the invented day, 17 December: who hangs on a string that begins at `from`, and how many honest people need the money sooner */
export function ofDay(from: number, onward = ASSUME.onward.mid): { crooks: number; honest: number; stuck: number; days: number } {
  const rule: Rule = { ...TRIES[3]!, from }, o = { crooks: CROOKS.filter(([p]) => p >= from).length, honest: 0, stuck: 0, days: 0 };
  HONEST.forEach((n, i) => { const p = i + 3; if (p >= from) { o.honest += n; o.days += n * days(rule, p); o.stuck += n * (1 - (1 - onward) ** (days(rule, p) / 30)); } });
  return o;
}
const asks = (rule: Rule, points: number, p: Bill | Call, say?: Say) => points >= rule.ask && (!rule.when || rule.when(p, say));
const dice = (n: number) => () => { n = (n + 0x6D2B79F5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** the half year, week by week: honest bills and jobs of crooks */
export function world(seed: number, A: World): Weeks {
  const r = dice(seed), pick = (n: number) => Math.floor(r() * n), some = <T,>(n: number, f: (_: unknown, i: number) => T): T[] => Array.from({ length: n }, f);
  const nine = some(9, () => CROOKS[pick(9)]!); // other crooks in every run
  return some(WEEKS, (_, week) => {
    const bills: Bill[] = [];
    for (let who = 0; who < PEOPLE; who++) for (let k = Math.floor(A.names * 12 / 52 + r()); k > 0; k--) {
      let x = pick(1191), points = HONEST.findIndex((n) => (x -= n) < 0) + 3;
      const elif = r() < A.same * 36 / 1191 ? pick(3) : -1; // three honest people the AI always finds strange
      if (elif >= 0) points = 75; else if (points >= 70 && r() < A.same) points = 40;
      bills.push({ who, day: week * 7 + pick(7), points, elif, firm: r() < 60 / 123, urgent: r() < A.urgent, a: r(), b: r(), c: r(), spare: r() });
    }
    const call = (): Call => { const [points, eur] = nine[pick(9)]!; return { who: pick(PEOPLE), day: pick(A.payers), trust: r(), points, eur, phone: r() < A.phone, slow: r() < A.slow, a: r(), b: r(), c: r(), tells: r() < A.tells, extra: r(), wrong: r(), face: r(), spare: r() }; };
    return { bills, jobs: some(JOBS, () => { const calls = some(Math.round(A.payers / STUDY.usual), call); return { week, wrong: r(), face: r(), n: calls.length, calls: calls.filter((v) => v.trust < STUDY.usual) }; }) }; // the others don't believe him anyway
  });
}

/** the honest side: what a try costs people who only want to pay a bill, or to be paid */
export function honest(rule: Rule, W: Weeks, A: World) {
  const care: number[] = Array(PEOPLE).fill(1), weeks: number[][] = [], waits = [new Set<number>(), new Set<number>(), new Set<number>()], shown: Record<number, boolean> = {}, n = { asked: 0, lost: 0, nights: 0, looks: 0, broken: 0, robbed: 0, stuck: 0 };
  let bills = 0, deals = 0, letter: Bill | null = null;
  for (const { bills: list } of W) {
    for (const p of list) {
      const wait = (d: number) => { n.nights += d; for (let i = 0; i < d; i++) waits[p.elif]?.add(p.day + i); };
      bills++;
      if (asks(rule, p.points, p)) {
        const stops = !p.urgent && p.a < STUDY.away * care[p.who]!;
        n.asked++; care[p.who]! *= 1 - A.dull; // one more needless question
        if (stops && (rule.once || p.b < A.forgot)) { n.lost++; letter ??= p; continue; } // nobody ever wakes this one
        if (stops) wait(1);
      }
      if (!(p.points >= rule.from!)) continue;
      if (p.urgent) { // a used bicycle, today. And what if the one who pays is the thief?
        deals++;
        if (rule.string && !rule.seen) n.robbed += +(p.b < A.wrong); else if (p.b < A.wary) n.broken++; else n.robbed++;
      }
      if (rule.string) n.stuck += +(p.c < 1 - (1 - A.onward) ** (days(rule, p.points) / 30));
      else if (!rule.face) wait(rule.sleeps!);
      else if (!p.firm && !shown[p.elif]) { // a firm shows itself once, when it opens the account
        if (p.elif >= 0) shown[p.elif] = true;
        n.looks++; if (p.c < A.shy) n.lost++; else wait(A.look);
      }
    }
    weeks.push([...care]); care.forEach((c, i) => { care[i]! += (1 - c) * A.fresh; });
  }
  const per = (x: number) => 1000 * x / bills;
  return { weeks, letter, asked: n.asked / PEOPLE, lost: per(n.lost), nights: per(n.nights), looks: per(n.looks), broken: per(n.broken), stuck: per(n.stuck), robbed: deals ? 100 * n.robbed / deals : 0, elif: waits.reduce((x, s) => x + s.size, 0) / 3 };
}

/** the other side: one crook, one sentence, one job of calls */
export function job(j: Job, say: Say, rule: Rule, A: World, care: readonly number[]) {
  type Paid = { who: number; day: number; eur: number; points: number; sees: number; tells: boolean; lets: boolean; waits: boolean; ends: number };
  const accounts = new Map<Call | Job | number, Paid[]>(), parts = say.parts ?? 1, log: { who: number; day: number; eur: number; what: Event['what']; when: number }[] = [], lost = new Set<number>(); let euros = 0;
  // 1. at the victim's phone: what goes out?
  for (const v of j.calls) {
    if (say.extra && v.extra >= A[say.extra]) continue; // doesn't go that far
    const called = say.calls && v.phone, night = (v.slow ? A.late : A.dawn) * (called ? 1 - A.coach : 1);
    const sees = v.day + 1 + Math.floor(Math.log(v.b) / Math.log(1 - night)); // the day it dawns on this person
    const yes = A.morning + (called ? (1 - A.morning) * A.coach : 0); // says yes at eight
    const small = STUDY.other + (STUDY.usual - STUDY.other) * (1 - care[v.who]! * (v.phone ? 1 - A.coach : 1)); // presses the small button at once. Habit and his voice help
    let day = v.day, known = false;
    if (say.euro) { if (rule.ask < 100 && v.c >= A.euro) continue; day++; known = !rule.once && !rule.strict; } // "You know S. Reimann now."
    for (let k = 0; k < parts && sees > day; k++, day++) {
      const points = v.points - (say.shop || (say.parts && !(rule.sum && k)) ? A.hide : 0) + (say.names && k ? A.again : 0);
      if (!known && v.trust >= small && asks(rule, points, v, say)) {
        if (rule.once || v.a >= yes || sees <= ++day) break;
        known = !say.names && !rule.strict; // after one yes the app knows him
      }
      const key = say.single ? v : say.names ? k : j;
      if (!accounts.has(key)) accounts.set(key, []);
      accounts.get(key)!.push({ who: v.who, day, eur: v.eur / parts, points, sees, tells: v.tells, lets: v.spare < yes, waits: v.c < A.wary, ends: 0 });
    }
  }
  // 2. at the other end: what can leave the account again?
  for (const [key, sums] of accounts) {
    const own = key as Partial<Job>, believed = (own.wrong ?? j.wrong) < A.wrong, shows = say.passes || (own.face ?? j.face) >= A.face;
    let stop = Infinity, tied = 0, first = Infinity, last = 0; // stop: from this day on nothing leaves
    for (const p of sums) {
      p.ends = !(p.points >= rule.from!) ? p.day : rule.face ? ((rule.payer ? p.lets : shows) ? p.day + A.look : Infinity) : p.day + days(rule, p.points);
      if (p.tells) stop = Math.min(stop, p.sees + A.look);
      if (rule.all && (p.tells || p.sees <= p.ends)) stop = Math.min(stop, p.sees);
    }
    if (believed || say.shop) stop = Infinity; // the shop is honest, and the goods are gone
    for (const p of sums) {
      const held = p.ends > p.day && !rule.friend && !(rule.string && say.shop && !(rule.seen && p.waits)), back = held && p.sees <= p.ends && p.sees <= stop && !(rule.string && believed);
      const what = p.day >= stop ? 'closed' : back ? 'back' : held && (stop <= p.ends || p.ends === Infinity) ? 'stays' : 'gone';
      if (what === 'gone') { euros += p.eur; lost.add(p.who); }
      else if (what !== 'closed') { tied += p.eur; first = Math.min(first, p.day); last = Math.max(last, Math.min(p.ends, stop, p.sees)); }
      log.push({ who: p.who, day: p.day, eur: p.eur, what, when: back ? p.sees : what === 'stays' ? Math.min(stop, p.ends) : p.ends });
    }
    if (tied && rule.pocket) euros += Math.min(tied, rule.pocket * (last - first)); // by card, a little every day
  }
  return { euros, people: lost.size, accounts: say.free ? 0 : say.single ? accounts.size : say.names ? 4 : say.passes && rule.face ? 1 / (1 - A.face) : 1, log };
}

/** one try, half a year, with his best sentence */
export function play(rule: Rule, W: Weeks, A: World, says: readonly Say[] = SAYS) {
  const cost = honest(rule, W, A), jobs = W.flatMap((w) => w.jobs), calls = jobs.length * jobs[0]!.n;
  const all = says.map((say) => {
    let euros = 0, people = 0, accounts = 0;
    for (const j of jobs) { const o = job(j, say, rule, A, cost.weeks[j.week]!); euros += o.euros; people += o.people; accounts += o.accounts; }
    return { people: 100 * people / calls, euros: euros / calls, account: accounts ? euros / accounts : null, left: (euros * (say.shop ? A.resale : 1) - accounts * A.price) / calls };
  });
  const best = all.reduce((m, x, i) => (x.left > all[m]!.left ? i : m), 0);
  return { ...cost, ...all[best]!, best, all };
}

/** Everything once, for the page. `line`: the bank pulls the golden line (try 2 and 3: who has to wait, try 4: where the string begins).
    `scene`: the first job in which four to seven people pay into one account, one of them sees it and two lose their money after that. Try 3 alone chooses it. Then the same people in the other versions, whatever comes */
export function run({ seed = 1, line, ...own }: { seed?: number; line?: number } & Partial<World> = {}): { now: Result; tries: Result[]; choice: Result[]; scene?: Scene } {
  const A = Object.fromEntries(Object.entries(ASSUME).map(([k, v]) => [k, own[k as keyof World] ?? v.mid])) as World, W = world(seed, A), fresh: number[] = Array(PEOPLE).fill(1);
  const pulled = (t: Rule): Rule => (line === undefined || !t.ask ? t : { ...t, [t.string ? 'from' : 'ask']: line, ...(t.from && { from: line }) });
  const show = (rule: Rule): Result => { const { weeks, ...t } = play(pulled(rule), W, A); return { name: rule.name, says: SAYS[t.best]!.say, ...t }; };
  const at = (j: Job, i: number, rule: Rule) => job(j, SAYS[i]!, rule, A, fresh).log, first = (x: { when: number }[]) => Math.min(...x.map((p) => p.when));
  const found = W.flatMap((w) => w.jobs).find((x) => { const l = at(x, 1, TRIES[2]!), saw = first(l.filter((p) => p.what === 'back')); return l.length > 3 && l.length < 8 && l.filter((p) => p.what === 'gone' && p.when > saw).length > 1; });
  const back = found && at(found, 1, TRIES[2]!).filter((p) => p.what === 'back'), you = back?.find((p) => p.when === first(back))!.who; // the first one who noticed: here the visitor stands
  const mine = found && { ...found, calls: found.calls.map((v) => (v.who === you ? { ...v, ...YOU } : v)) }, see = (i: number, rule: Rule): Event[] => at(mine!, i, rule).map((p) => (p.who === you ? { ...p, who: 'you' as const } : p));
  const scene: Scene | undefined = found && { week: see(1, TRIES[2]!), alarm: see(1, CHOICE[0]!), 'alarm, an account for each': see(7, CHOICE[0]!), face: see(1, CHOICE[1]!), 'face, the owner shows it': see(8, CHOICE[1]!), 'four parts': see(3, TRIES[2]!), string: see(1, TRIES[3]!), 'string, an account for each': see(7, TRIES[3]!) };
  return { now: show(NOW), tries: TRIES.map(show), choice: CHOICE.map(show), scene };
}
