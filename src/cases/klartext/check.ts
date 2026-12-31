/* What the kit knows about an account number and about a month. No list of
   countries: a number from another country is only checked by its own sum. */
export type Lang = 'en' | 'de';
export const EXAMPLE = 'DE89 3704 0044 0532 0130 00';
export const plain = (v: string) => v.replace(/\s/g, '').toUpperCase();
/** the sum of the IBAN standard: letters become numbers, the first four go to the end, and 97 must leave 1 */
const sum = (v: string) => { let r = 0; for (const c of v.slice(4) + v.slice(0, 4)) for (const d of String(parseInt(c, 36))) r = (r * 10 + +d) % 97; return r === 1; };
/** null = it fits. Otherwise what is wrong and what to do */
export function checkIban(v: string, l: Lang = 'en'): string | null {
  const s = plain(v), en = l === 'en', n = 22 - s.length; if (!s) return en ? 'Enter your IBAN. It is on your bank card.' : 'Geben Sie Ihre IBAN ein. Sie steht auf Ihrer Bankkarte.';
  if (/[^A-Z0-9]/.test(s)) return en ? 'IBAN can only have letters and numbers. Remove the other characters.' : 'Die IBAN darf nur Buchstaben und Zahlen haben. Löschen Sie die anderen Zeichen.';
  if (s.startsWith('DE') && n) { const k = Math.abs(n), one = k === 1; return en ? `IBAN is ${k} character${one ? '' : 's'} too ${n > 0 ? 'short' : 'long'}. Compare it with your bank card.` : `${n > 0 ? `Der IBAN fehl${one ? 't' : 'en'} ${k} Zeichen.` : `Die IBAN hat ${k} Zeichen zu viel.`} Vergleichen Sie die Nummer mit Ihrer Bankkarte.`; }
  return s.length > 14 && sum(s) ? null : en ? 'There is a typing mistake in the IBAN. Two digits may be swapped. Compare it with your bank card.' : 'In der IBAN ist ein Tippfehler. Vielleicht sind zwei Ziffern vertauscht. Vergleichen Sie die Nummer mit Ihrer Bankkarte.';
}
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;
const DE = ['januar', 'februar', 'märz', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'dezember'];
/** 1 to 12, 'range' for a number that is no month, 'word' for a word that is none, null for nothing */
export function readMonth(v: string): number | 'range' | 'word' | null {
  const s = v.trim().toLowerCase().replace(/\.$/, ''); if (!s) return null; if (/^\d+$/.test(s)) return +s >= 1 && +s <= 12 ? +s : 'range';
  const t = s.replace('ae', 'ä').replace('maerz', 'märz'); if (t.length < 3) return 'word'; for (let i = 0; i < 12; i++) if (MONTHS[i]!.toLowerCase().startsWith(t) || DE[i]!.startsWith(t) || DE[i]!.replace('ä', 'a').startsWith(t)) return i + 1; return t === 'sept' ? 9 : t === 'mrz' ? 3 : 'word';
}
