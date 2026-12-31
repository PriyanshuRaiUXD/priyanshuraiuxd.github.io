/* The ear as data (simulated, no patient): 320 tones from 250 Hz to 8 kHz,
   one displacement per tone. Everything about this project reads this file. */
export const TONES = 320;
export const hertz = (tone: number) => 250 * 32 ** ((tone - 1) / (TONES - 1));
/** where a frequency lies on the axis, 0..1 */
export const along = (f: number) => Math.log(f / 250) / Math.log(32);
/* The normal eardrum: 56 people, laser on the centre of the eardrum (Whittemore
   2004, read from Rosowski 2008), movement from end to end in nanometres at
   100 dB SPL, mean and one standard deviation. 250 Hz and everything above
   6 kHz is continued. With the middle ear full of fluid it is about 25 dB less
   at every tone, one eighteenth (Ravicz 2015, donated ears).
   Notes: ../../../../research/ent/CHECKED.md, numbers: ent-data.json. */
const AT = [250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300, 8000].map(along);
const MEAN = [200, 199, 195, 191, 193, 185, 171, 127, 94, 77, 78, 78, 72, 64, 55, 39], LOW = [138, 136, 123, 113, 114, 111, 106, 79, 57, 44, 42, 41, 39, 31, 24, 17], HIGH = [289, 292, 308, 325, 328, 309, 278, 206, 158, 136, 147, 147, 130, 136, 124, 91];
const read = (v: number[], f: number) => { let i = 0; while (i < AT.length - 2 && f > AT[i + 1]!) i++; const k = Math.max(0, Math.min(1, (f - AT[i]!) / (AT[i + 1]! - AT[i]!))); return Math.exp(Math.log(v[i]!) * (1 - k) + Math.log(v[i + 1]!) * k); };
export const normal = (f: number) => [read(LOW, f), read(HIGH, f)] as const;
/** a simulated ear: where it differs from the mean, in dB. hill and dip: place on the axis, width, size */
export interface Ear { off: number; hill: [number, number, number]; dip: [number, number, number]; fluid: number }
export const HEALTHY: Ear = { off: -0.6, hill: [0.355, 0.13, 3.9], dip: [0.66, 0.05, 3], fluid: 0 };
export const STUCK: Ear = { off: 0, hill: [0.3, 0.2, 0.8], dip: [0.6, 0.07, 2], fluid: 25 };
/** movement of the eardrum from end to end in nanometres, at a place 0..1 on the frequency axis */
export const nano = (f: number, e: Ear) => { const b = (q: [number, number, number]) => q[2] * Math.exp(-(((f - q[0]) / q[1]) ** 2)), rough = 0.35 * Math.sin(f * 47) + 0.25 * Math.sin(f * 83 + 1) + (e.fluid / 25) * (0.9 * Math.sin(f * 71) + 0.6 * Math.sin(f * 129)); return read(MEAN, f) * 10 ** ((e.off + b(e.hill) - b(e.dip) + rough - e.fluid) / 20); };
/** the same as a share of a full swing: what one sees */
export const moves = (f: number, e: Ear) => nano(f, e) / 300;
/** height on the doctors' chart: 1 to 1000 nm, every step ten times more */
export const level = (nm: number) => Math.max(0, Math.log10(Math.max(1, nm)) / 3);
