/* MILLI, THE DATA. Everything is invented: the medicine, its strengths, the
   weights, the amounts, the people. Nobody may ever measure with it. Only inputs
   stand here, the same as in research/proto/milli-data.json; every number on a
   screen is worked out below. `node research/proto/milli-app-check.mjs` compares
   both files. Never 24 or 7 mg in 1 ml: those are real syrups for children. */
export type Size = 1 | 3 | 5 | 10;
export type Id = 'mia' | 'emil' | 'nora' | 'ada' | 'ben' | 'tom' | 'lia';
/** mg in 1 ml */
export const STRENGTHS = [5.5, 11];
/** from kg, to under kg, mg */
export const BANDS: [number, number, number][] = [[7, 10, 27.5], [10, 13, 44], [13, 16, 55], [16, 21, 66], [21, 27, 88], [27, 35, 110]];
/** inside and outside in mm, a mark every .. ml */
export const SYRINGES: Record<Size, [number, number, number]> = { 1: [4.78, 6.6, 0.1], 3: [8.66, 10.6, 0.5], 5: [12.06, 14.2, 0.5], 10: [14.5, 16.8, 1] };
export const SIZES: Size[] = [1, 3, 5, 10];
export const RULES = { oldDays: 90, askDays: 14, far: 0.3333, step: 0.1, least: 2, most: 60, eye: 0.25 };
export const STORY = {
  desk: ['2026-12-03', '15:04'], night: ['2026-12-04', '03:12'], later: ['2027-06-09', '02:40'], /** from the question to the dose, minutes */ takes: 2,
  kg: 15.1, withHer: 78.3, withoutHer: 63.2, grown: 16.4, /** last year's syringe */ old: { mg: 44, bottle: 11 },
} as const;
export interface Kid { name: string; age: number; he?: boolean; kg: number; /** weighed on */ day: string; mg: number; bottle: number; /** what the scale at home says tonight */ tonight: number; /** a new weight, asked for by the pharmacy */ today?: number; powder?: boolean; /** strength and day of the line that is still at home */ old?: [number, string] }
export const KIDS: Record<Id, Kid> = {
  mia: { name: 'Mia K.', age: 3, kg: 14.8, day: '2026-10-02', mg: 55, bottle: 11, tonight: STORY.kg },
  emil: { name: 'Emil R.', age: 5, he: true, kg: 17.7, day: '2026-08-02', mg: 66, bottle: 11, today: 18.4, tonight: 18.5 },
  nora: { name: 'Nora S.', age: 8, kg: 28.5, day: '2026-12-03', mg: 110, bottle: 5.5, tonight: 28.6 },
  ada: { name: 'Ada W.', age: 1, kg: 9.2, day: '2026-12-01', mg: 27.5, bottle: 11, tonight: 9.2 },
  ben: { name: 'Ben W.', age: 2, he: true, kg: 11.8, day: '2026-12-01', mg: 44, bottle: 11, tonight: 11.9 },
  tom: { name: 'Tom H.', age: 4, he: true, kg: 15.2, day: '2026-12-01', mg: 55, bottle: 11, old: [5.5, '2026-10-14'], tonight: 15.3 },
  lia: { name: 'Lia F.', age: 1, kg: 8.6, day: '2026-12-03', mg: 27.5, bottle: 11, powder: true, tonight: 8.7 },
};
/** who waits, in this order. Two children can live in one home */
export const HOMES: Id[][] = [['mia'], ['emil'], ['nora'], ['ada', 'ben'], ['tom'], ['lia']];
export const homeOf = (id: Id) => HOMES.find((h) => h.includes(id))!;
export const first = (id: Id) => KIDS[id].name.split(' ')[0]!;
/** "Ada and Ben W." */
export const familyOf = (h: Id[]) => (h.length > 1 ? `${first(h[0]!)} and ${KIDS[h[1]!].name}` : KIDS[h[0]!].name);

/* ── how a number comes about ──────────────────────────────────────────── */
const r2 = (v: number) => Math.round(v * 100) / 100;
export const mlOf = (mg: number, bottle: number) => r2(mg / bottle);
/** the smallest syringe that holds it in one go */
export const sizeOf = (ml: number) => SIZES.find((s) => ml <= s) ?? null;
/** the row of the table an order comes from, and the row a weight belongs to */
export const bandOf = (mg: number) => BANDS.find((b) => b[2] === mg)!;
export const bandFor = (kg: number) => BANDS.find((b) => kg >= b[0] && kg < b[1]);
export const inBand = (kg: number, b: [number, number, number]) => kg >= b[0] && kg < b[1];
export const daysFrom = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
export const later = (day: string, n: number) => new Date(Date.parse(day) + n * 864e5).toISOString().slice(0, 10);
/** the pharmacy has only put the golden mark there: where last year's mark stands */
export const OLD_ML = mlOf(STORY.old.mg, STORY.old.bottle);

/* ── how it is written ─────────────────────────────────────────────────── */
export const n1 = (v: number) => v.toFixed(1);
export const dayOf = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
export const monthOf = (d: string) => dayOf(d).split(' ')[1]!;
export const plus = (t: string, min: number) => { const [h, m] = t.split(':').map(Number), v = h! * 60 + m! + min; return `${String(Math.floor(v / 60) % 24).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`; };
