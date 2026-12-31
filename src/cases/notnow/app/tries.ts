import { ASSUME, CHOICE, days, ofDay, TRIES, YOU, type Event, type Rule, type Scene } from '../bench';
import MANY from '../bench.json';
import { euro, LINDNER, many, MONEY, short, type Pay } from './data';

/* NOT NOW, THE FOUR TRIES. Everything that differs from try to try stands here: what a try is called, what it changes,
   what breaks it, every word, and the moves of every stop. The parts themselves know nothing about tries.
   No number is typed in: days, sums and people come from the bench (../bench.ts runs in the page, ../bench.json holds its 200 half years).
   Every sentence on the page is simulated with invented people. */

/* ── days, names, money ─────────────────────────────────────────────────── */
/** day 0 of the bench is Wednesday, 16 December 2026. On day 1 somebody pays, on day 2 the money goes out */
const on = (day: number) => new Date(Date.UTC(2026, 11, 16 + day)), MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const date = (day: number) => `${on(day).getUTCDate()} ${MONTH[on(day).getUTCMonth()]}`;
export const weekday = (day: number) => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][on(day).getUTCDay()]!;
export const PAID = 1, OUT = 2, /** you see that it was a crook */ SEEN = 4, /** then somebody at the bank has looked */ LOOKED = SEEN + ASSUME.look.mid;

/** 88 points: the AI finds him strange. He is Silas, 19, and the crook only borrowed his account */
export const REIMANN: Pay = { ...LINDNER, id: -1, to: 'S. Reimann', s: YOU.points, crook: true, eur: YOU.eur, what: 'Safe account', why: 5, iban: 'DE00 0000 0021 7704 4310 08', t: 1002 };
export const ONE_EURO: Pay = { ...REIMANN, eur: 1 };
export const KNOWN: Pay & { before: string } = { ...REIMANN, known: 1, before: 'You have paid him once' };
/** what sleeps beside the dentist in try 1: it is answered the next morning, the dentist is not */
export const PILE = [580, 49.2] as const;
/** the last day of whatever happens at the other end, for a payment that went out on day 2 */
export const until = (rule: Rule, points: number) => OUT + days(rule, points);

/* ── the tries ──────────────────────────────────────────────────────────── */
export type No = 1 | 2 | 3 | 4;
export interface Try { /** read aloud at its number, never printed */ name: string; /** the headline, broken by hand into two lines */ head: readonly [string, string]; /** what it is and what goes wrong. Stands there at once, never later */ line: string; rule: Rule; /** the hard case, for whoever builds on this */ breaks: string; /** where its numbers stand in bench.json */ row: keyof typeof MANY.middle }
export const TRY: Record<No, Try> = {
  1: { name: 'every new name sleeps', head: ['Every new name sleeps', 'until morning.'], line: 'You forget one, and the dentist’s reminder ties the first knot.', rule: TRIES[0]!, breaks: 'Nobody says no to the dentist. She is forgotten.', row: '1 every new name sleeps' },
  2: { name: 'an AI finds the strange ones', head: ['An AI finds the strange', 'ones. Only those sleep.'], line: '“One euro first,” says the crook. You agree, then 4,500 follow.', rule: TRIES[1]!, breaks: 'The friendly question at eight also asks people who still believe him. One yes, and the app knows him.', row: '2 an AI gives a number' },
  3: { name: 'the money sleeps at his end', head: ['So the money sleeps', 'at his end.'], line: 'Five people paid. You noticed, and the other four never heard.', rule: TRIES[2]!, breaks: 'Five people lie in one pocket, and nobody can see that from one phone.', row: '3 it sleeps at his end, a week' },
  4: { name: 'the money comes on a string', head: ['He gets the money', 'at once, on a string.'], line: 'Strange payments get a longer string. Pull yours.', rule: TRIES[3]!, breaks: 'A real shop. Goods don’t hang on a string.', row: '4 it comes on a string' },
};
export const NAMES = [1, 2, 3, 4].map((n) => TRY[n as No].name);
/** stands below the numbers, in all four, and again under "Same AI" */
export const LABEL = 'Simulated with invented people';

/** after try 3 the visitor decides. Both are honest, both fall */
export type Answer = 'alarm' | 'face';
export const QUESTION = 'How do you protect the other four?';
export const ANSWER: Record<Answer, { button: string; line: string; rule: Rule; row: keyof typeof MANY.middle }> = {
  alarm: { button: 'One alarm counts for all', line: 'Next time he borrows five accounts.', rule: CHOICE[0]!, row: '3>4 one alarm counts for all' },
  face: { button: 'He has to show his face', line: 'Silas does. The crook borrowed his account.', rule: CHOICE[1]!, row: '3>4 only a face wakes it' },
};
/** the real reason for try 4. Follows both answers */
export const BOTH = 'And 4,500 in four parts isn’t strange.';
/** a part of a sum looks less strange. 88 - 20 = 68: under the line of 70 */
export const PARTS = 4, PART_POINTS = YOU.points - ASSUME.hide.mid, PART: Pay = { ...REIMANN, eur: REIMANN.eur / PARTS, s: PART_POINTS };

/* ── the coins in the hand ──────────────────────────────────────────────── */
/** One run of the bench, half a year with seed 1. The scene is its first job that fits, try 3 alone has chosen it, and nobody has picked it by hand.
    A coin arrives on `day`. On the day `when` it goes home (`back`), or it opens its eyes and is taken (`gone`), or it stands still (`stays`). `closed` = it can't be paid in any more. */
export const SCENE = MANY.scene as unknown as Scene;
export type List = keyof typeof SCENE;
export const coins = (list: List): Event[] => [...SCENE[list]].sort((a, b) => a.day - b.day || (a.who === 'you' ? -1 : b.who === 'you' ? 1 : a.when - b.when));

/* ── the words of the new screens ───────────────────────────────────────── */
/** what lies on the string of the scene, and what was spent by card until you pulled: 50 euros a day, shared by what each one had paid in */
export const TIED = coins('string').filter((p) => p.what !== 'closed'), SPENT = TRIES[3]!.pocket! * (SEEN - Math.min(...TIED.map((p) => p.day))), MINE = Math.round((100 * SPENT * YOU.eur) / TIED.reduce((n, p) => n + p.eur, 0)) / 100;
interface Words { /** small, above */ top?: string; /** the serif line */ ask?: string; sum?: string; under?: string; /** the button that waits or takes back, and its second line */ a?: readonly [string, string?]; b?: string }
const who = short(REIMANN.to), sum = euro(REIMANN.eur);
/** at the other end: what the money can do until its string is off */
export const tied = (day: string) => `New until ${day}: for names you know, and ${TRIES[3]!.pocket} € a day.`;
export const SCREENS = {
  /** try 1, thirteen days later. The two others were paid on the first morning. The card itself is the one of the prototype */ forgotten: { top: `Asleep since ${date(PAID)}`, sum: euro(MONEY - PILE[0] - PILE[1]) },
  /** try 3, sent */ theirs: { ask: `Sent to ${who}`, sum, under: `It sleeps there until ${date(until(TRIES[2]!, REIMANN.s))}.`, a: ['Take it back'], b: 'Done' },
  taken: { ask: 'Taken back.', sum },
  /** try 4, sent */ strung: { ask: `Sent to ${who}`, sum, a: ['Pull it back', `until ${date(until(TRIES[3]!, REIMANN.s))}`], b: 'Done' },
  still: { ask: 'It stands still.', sum, under: `The bank looks by ${weekday(LOOKED)}.`, b: 'Let it go' },
  home: { ask: `${euro(REIMANN.eur - MINE)} are back.`, under: `${euro(MINE)} were spent by card.` },
  /** one of the other people in the same account */ too: { ask: `Somebody has pulled at ${who}.`, under: `Your ${euro(TIED[0]!.eur)} stand still, too.` },
  /* the other end: the phone of whoever is paid */
  face: { ask: 'Show your face. Then it is yours.', sum },
  hold: { top: `${who} pays`, ask: 'a new name', sum, a: ['Not now', `from ${date(until(TRIES[3]!, REIMANN.s))}`], b: 'Give it back' },
  got: { sum: euro(LINDNER.eur), ask: 'Yours', under: tied(date(until(TRIES[3]!, LINDNER.s))) },
  free: { sum: euro(LINDNER.eur), ask: 'Yours' },
  shut: { ask: 'This account stands still.', under: `The bank looks by ${weekday(LOOKED)}. Is that wrong? Talk to us.` },
} satisfies Record<string, Words>;
/** `new`, `bed`, `asks`, `sent` are the four of the finished prototype */
export type Screen = 'new' | 'bed' | 'asks' | 'sent' | 'forgotten' | 'theirs' | 'taken' | 'strung' | 'still' | 'home' | /* only by hand */ 'back';
export type His = 'face' | 'hold' | /* only by hand */ 'asleep' | null;

/* ── the stops ──────────────────────────────────────────────────────────── */
/** what the stage shows. Your phone, the dentist and the numbers never move. Only what stands right of the phone changes */
export interface Shot {
  words: No | 'ask' | 'answer' | 'both'; /** your phone */ you: Screen; pay: Pay; /** the day in its bar */ day: number; /** minute of the day */ time: number;
  right: 'hand' | 'chart'; /** which coins lie in the hand, and until which day they have been played */ list: List | null; upto: number;
  /** chart: where your coin stands, in points. 69.4 = a hair under the line */ mine: number | null; parts: boolean;
  letter: boolean; /** five accounts in place of one */ rings: boolean; him: His; /** the line from your phone into the hand. none = it ends in your button */ string: 'none' | 'path' | 'tied' | 'tight' | 'home'; /** the dentist's string has fallen off */ off: boolean; /** knots tied so far */ knots: 0 | 1 | 2 | 3;
}
/** [ms after the step before, what changes, the press that does it]. A press by hand does the step at once. Whoever scrolls on gets the sum of all steps, so every stop has one end */
export type Step = readonly [number, Partial<Shot>, ('a' | 'b' | 'pull')?];
export type StopName = '1' | '1 broke' | '2' | '2 broke' | '3' | '3 ask' | '3 answer' | '3 broke' | '4' | '4 string' | '4 pulled';
/** for useTries(STOPS, undefined, STAND) */
export const STAND = 650, AT: readonly StopName[] = ['1', '1 broke', '2', '2 broke', '3', '3 ask', '3 answer', '3 broke', '4', '4 string', '4 pulled'];
export const STOPS = AT.map((name, i) => ({ u: i / AT.length, n: Number(name[0]), broke: name.endsWith('broke') }));

const EIGHT = 480, none = { letter: false, rings: false, parts: false, him: null, mine: null, list: null, upto: 0, string: 'path', off: false } as const;
export const PLAY: Record<Exclude<StopName, '3 answer'>, readonly Step[]> & Record<'3 answer', Record<Answer, readonly Step[]>> = {
  '1': [[0, { ...none, words: 1, you: 'new', pay: LINDNER, day: PAID, time: LINDNER.t, right: 'hand', string: 'none', knots: 0 }]],
  '1 broke': [
    [0, { you: 'bed' }, 'a'],
    [650, { day: OUT, time: EIGHT }], //                              the two others in the pile are answered and leave
    [450, { you: 'forgotten', day: 14 }], //                          18 to 30 December run in the bar, 800 ms
    [800, { letter: true }], //                                       450 ms
    [450, { knots: 1 }]],
  '2': [[0, { ...none, words: 2, you: 'new', pay: ONE_EURO, day: PAID, time: REIMANN.t, right: 'chart', mine: REIMANN.s, knots: 1 }]],
  '2 broke': [
    [0, { you: 'bed' }, 'a'],
    [600, { you: 'asks', day: OUT, time: EIGHT }],
    [500, { you: 'sent', time: EIGHT + 2 }, 'b'], //                  the finger is read first, 600 ms. Then "You know S. Reimann now."
    [250, { mine: 69.4 }], //                                         and his coin falls under the line, 400 ms
    [450, { you: 'new', pay: KNOWN, time: EIGHT + 5 }], //            4,500.00 €, and the two buttons swap: Send is big. 2.5 s after the first press
    [400, { knots: 2 }]],
  '3': [[0, { ...none, words: 3, you: 'theirs', pay: KNOWN, day: OUT, time: EIGHT + 6, right: 'hand', list: 'week', upto: OUT, knots: 2 }]],
  '3 ask': [
    [0, { words: 'ask', you: 'taken', day: SEEN, upto: SEEN }, 'a'],
    [800, { day: 5, upto: 5 }], //                                    a day after you knew it, two more people pay
    [650, { day: 7, upto: 7 }], [550, { day: 9, upto: 9 }], [550, { day: 12, upto: 12 }]],
  '3 answer': {
    alarm: [
      [0, { words: 'answer', you: 'theirs', day: OUT, list: 'alarm', upto: OUT, rings: false, him: null }],
      [600, { you: 'taken', day: SEEN, upto: SEEN }], //              one press, and all of them stand still
      [600, { day: 5, upto: 5 }], //                                  two more come and can't pay in
      [900, { you: 'theirs', day: OUT, list: 'alarm, an account for each', upto: OUT, rings: true }], // the line about five accounts appears here
      [600, { you: 'taken', day: SEEN, upto: SEEN }], [400, { day: 7, upto: 7 }], [400, { day: 9, upto: 9 }], [400, { day: 12, upto: 12 }]],
    face: [
      [0, { words: 'answer', you: 'theirs', day: OUT, list: 'face, the owner shows it', upto: PAID, rings: false, him: 'face' }],
      [1300, { upto: OUT }], //                                       card and face are the same. The first coin opens its eyes, yours and a third one roll in
      [700, { you: 'taken', day: SEEN, upto: SEEN }], [600, { day: 5, upto: 5 }], [600, { day: 7, upto: 7 }]],
  },
  '3 broke': [
    [0, { words: 'both', right: 'chart', him: null, rings: false, list: null, you: 'new', pay: REIMANN, day: PAID, time: REIMANN.t, mine: REIMANN.s }],
    [700, { parts: true, mine: PART_POINTS, pay: PART }], //          it breaks, four small coins drop to 68, and Send is big
    [700, { you: 'sent' }, 'b'], [450, { day: 2 }], [450, { day: 3 }], [450, { day: SEEN }], // one a day rolls out under the line. On the fourth day you notice, and the last one stays
    [300, { knots: 3 }]],
  '4': [[0, { ...none, words: 4, you: 'new', pay: KNOWN, day: OUT, time: EIGHT + 5, right: 'hand', list: 'string', upto: 0, knots: 3 }]],
  '4 string': [
    [0, { you: 'strung', upto: OUT, string: 'tied', time: EIGHT + 6 }, 'b'], // the coin rolls into the hand with open eyes, 700 ms, and the line ties itself to it
    [900, { him: 'hold' }]], //                                       450 ms from above. Then nothing moves: Not now has changed sides
  '4 pulled': [
    [0, { you: 'still', day: SEEN, upto: SEEN, string: 'tight', him: null }, 'pull'],
    [560, { string: 'home' }], //                                     the others come along on the same string
    [940, { you: 'home', day: LOOKED }], //                           22 December: somebody at the bank has looked
    [900, { day: until(TRIES[3]!, LINDNER.s), off: true }]], //       on to 18 January, 900 ms. The dentist's string falls off, and she doesn't look up
};
/** the whole picture at the end of a stop: what a fast scroller, less motion and paper get */
export const end = (name: StopName, answer: Answer = 'alarm'): Shot => AT.slice(0, AT.indexOf(name) + 1).reduce((s, k) => (k === '3 answer' ? PLAY[k][answer] : PLAY[k]).reduce((x, [, p]) => ({ ...x, ...p }), s), {} as Shot);

/** one sentence for a screen reader, when a stop has come to its end */
export const TOLD: Record<StopName, string> = {
  '1': 'Try 1. You pay Dr. Lindner, a new dentist. The big button is Not now.', '1 broke': `${date(14)}. You have forgotten the payment, and a reminder from the dentist lies on your phone. Try 1 broke.`,
  '2': 'Try 2. One euro to S. Reimann. The AI finds the name strange, the big button is Not now.', '2 broke': 'You said yes in the morning. Now the app knows S. Reimann, and under 4,500 euros the big button is Send. Try 2 broke.',
  '3': 'Try 3. Your 4,500 euros lie asleep in the hand of the crook, beside the money of others.', '3 ask': 'You took yours back. Two more people paid after that, and three of five lost their money. How do you protect the other four?',
  '3 answer': '', '3 broke': 'In four parts the money goes under the line of the AI. Try 3 broke.',
  '4': 'Try 4. The big button is Send.', '4 string': 'The money is in his hand, and it hangs on a string. To a new name his big button is Not now.', '4 pulled': `You pulled, and the money comes back, together with that of the others. ${SCREENS.home.under} The string of the dentist fell off by itself.`,
};
export const TOLD_ANSWER: Record<Answer, string> = { alarm: 'With one alarm nobody loses anything. Then he borrows five accounts, and three of five lose their money again.', face: 'Silas shows his own face. Four of five lose their money.' };

/* ── "Same AI": the desk with the line at 40 ────────────────────────────── */
/** the desk begins at 70 like the finished prototype and goes to 40. `LOW` of data.ts becomes this one */
export const BEFORE = TRIES[1]!.ask, NOW_AT = TRIES[3]!.from!, ASKS = TRIES[3]!.ask;
export const stuck = (line: number) => Math.round(ofDay(line).stuck);
export const DESK = {
  head: 'On a string', /* only after the first touch: until then the window is calm */ asks: `asks first, from ${ASKS}`,
  crooks: (line: number) => `${ofDay(line).crooks} of 9 crooks`, honest: (line: number) => `${ofDay(line).honest} of 1,191 honest payments`,
  need: (line: number) => (stuck(line) ? `About ${stuck(line)} of them ${stuck(line) === 1 ? 'needs' : 'need'} the money sooner.` : ''),
  days: (points: number, line: number) => (points >= line ? `${days({ ...TRIES[3]!, from: line }, points)} day${days({ ...TRIES[3]!, from: line }, points) === 1 ? '' : 's'}` : 'no string'),
  rest: (line: number) => `${many(1200 - ofDay(line).crooks - ofDay(line).honest)} without a string`,
  /** the live sentence, only when a hand has moved the line. It takes the place of the line below the headline */
  live: (line: number) => (ofDay(line).crooks + ofDay(line).honest ? `Line at ${line}: a string for ${ofDay(line).crooks} of 9 crooks and ${ofDay(line).honest} honest payments.` : `Line at ${line}: nobody is on a string.`),
};
