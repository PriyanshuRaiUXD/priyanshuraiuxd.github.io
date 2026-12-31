import { NEAR } from './day';

/* The day of the bank and the account of one customer. Everything a screen says
   is counted from here, no number is typed into a screen. */
export interface Pay {
  id: number; /** how strange the AI finds it, 0 to 100 */ s: number; /** known a week later, never on the day */ crook: boolean; /** minute of the day */ t: number;
  to: string; eur: number; what: string; /** reason, a place in WHY */ why: number; iban?: string;
  /** paid this often before: then the name is not new */ known?: number; /** the same in words */ before?: string; /** to this name today, all together, and in how many parts */ today?: [number, number];
}
/** the line can be pulled from LOW to TOP. TODAY is the one in use */
export const LOW = 55, TOP = 96, TODAY = 70, MIDNIGHT = 1440, SMALL = [0, 50, 100, 250] as const;
/** what the desk writes about a customer, and what the phone says to the same customer */
export const WHY: readonly (readonly [string, string])[] = [
  ['Four times the usual amount', 'Four times your usual amount.'], ['Three times the usual amount', 'Three times your usual amount.'], ['Largest payment this year', 'Your largest payment this year.'],
  ['Limit raised an hour before', 'You raised your limit an hour ago.'], ['New phone since yesterday', 'You have had this phone since yesterday.'], ['Added two minutes earlier', 'You added this name two minutes ago.'],
  ['Added one minute earlier', 'You added this name one minute ago.'], ['First payment abroad', 'Your first payment abroad.'], ['Name differs by one letter', 'The name on that account differs by one letter.'],
  ['Second new name today', 'Your second new name today.'], ['Late for this customer', 'Later than you usually pay.'], ['Emptied a savings account first', 'You emptied a savings account first.'], ['Sixth customer to pay this name', 'Five others have paid this name, too.']];

const D62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
/** the payments that can come near the line, strangest on top, within one number the later one on top */
export const DAY: readonly Pay[] = NEAR.split('\n').map((l, id) => { const [s, t, to, eur, what, why, iban] = l.split('|') as [string, string, string, string, string, string, string?]; return { id, s: parseInt(s), crook: s.endsWith('!'), t: +t, to, eur: +eur, what, why: D62.indexOf(why), iban }; }).sort((a, b) => b.s - a.s || b.t - a.t);
const named = (to: string) => DAY.find((p) => p.to.startsWith(to))!;
export const LINDNER = named('Dr. Lindner'), WEBER = named('Jonas Weber');

export interface Rule { line: number; small: number }
/** all payments of the day. Those under 55 points have no name on any screen */
export const ALL = 1200;
/** Not now is the big button for this payment. The one rule of the whole product */
export const waits = (p: Pay, r: Rule) => !p.known && p.s >= r.line && (p.today?.[0] ?? p.eur) >= r.small;
/** what the desk counts: for whom the big button was Not now. Never what they did then, nobody knows that */
export function count(r: Rule) {
  const big = DAY.filter((p) => waits(p, r)), bad = big.filter((p) => p.crook), allCrooks = DAY.filter((p) => p.crook).length;
  return { big: big.length, crooks: bad.length, honest: big.length - bad.length, asked: bad.reduce((n, p) => n + p.eur, 0), allCrooks };
}

/* the account of the visitor */
export const MONEY = 6312.08;
export const BOOKED: readonly (readonly [string, readonly (readonly [string, string, number])[]])[] = [
  ['Wednesday, 16 December', [['Thiele, bakery', 'Card', 6.4], ['Anna Reuter', 'You have paid her 14 times', 25]]],
  ['Tuesday, 15 December', [['City works, power', 'Standing order since 2021', 84.2], ['Salary', 'Muster Papier GmbH', -2410]]]];

export const euro = (n: number) => `${n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\u00a0€`;
export const many = (n: number) => n.toLocaleString('en-GB');
export const hm = (m: number) => `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`;
/** 17 December 2026 is a Thursday, day 0 */
export const weekday = (day: number) => ['Thursday', 'Friday', 'Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday'][day % 7]!;
export const short = (to: string) => to.split(',')[0]!;
export const initials = (to: string) => { const w = short(to).split(' ').filter((x) => /^\p{L}/u.test(x)); return w[0]![0]! + (w.length > 1 ? w[w.length - 1]![0]! : ''); };
