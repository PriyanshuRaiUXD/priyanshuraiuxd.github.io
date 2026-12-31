/* The invented weeks of four kinds of machines, and the few rules that turn them
   into every figure on both screens. Nothing on a screen is typed in by hand. */
export type Ans = 'leave' | 'mend' | 'slot';
export const ANS: Ans[] = ['leave', 'mend', 'slot'];
export interface Kind { code: string; name: string; steps: string[]; /** the step that asks for an answer */ ask: number; fault: string; /** seconds for one stop, step by step */ sec: number[]; waits: number; machines: string[]; /** the same at the asking step, machine by machine */ secEach: number[]; signed: { week: number; answer: Ans } | null; /** what is changed, what is better then, what stays with the slot, why one could leave it */ words: string[]; /** the stops: one letter for one machine at the asking step, and all other steps packed (see step4-app.py) */ big: string; small: string }

/* made by research/proto/step4-app.py from research/proto/step4-data.json */
export const NOW = 51, ASKS = 50, PART = 5, VISITS = 5, LAST = 53;
export const SLOT = { start: 12, low: 5, high: 40 }, MEND = { start: 10, choices: [20, 10, 5, 2] };
/** the machine of the visitor, and how many of its stops are theirs */
export const YOURS = { kind: 0, machine: 10, jams: 3 };
export const KINDS: Kind[] = [
  { code: 'CP 6', name: 'Carton packer', steps: ['Take the box', 'Open it', 'Fill it', 'Fold the lid', 'Tape it', 'Push it out'], ask: 4, fault: 'the lid gets stuck', sec: [22, 35, 29, 41, 33, 18], waits: 0,
    machines: 'A1 A2 A3 A4 A5 A6 B1 B2 B3 C1 C2 C3 C4 C5 D1 D2 E1 E2 E3 E4 F1 G1 G2 G3 G4 G5'.split(' '), secEach: [42, 44, 48, 39, 45, 44, 39, 40, 47, 32, 41, 48, 41, 42, 34, 46, 36, 31, 33, 47, 51, 32, 36, 38, 45, 33], signed: null,
    words: ['guide rail', 'The lid runs straight', 'The lid still gets stuck', 'Boxes under 2 mm bend here.'],
    big: 'OUPcmsZUMETicVMbMQgMYZWORLRgZYilZeOGVjcTQcTNnRhUjSWNQgNVqrUdNGRecVXYSLWXcaeUYRXYOYqgeYREZlfQTeOQdXVZXTOMWhWVwiUcTFVniYVdQMcZcbpMYTPWZZrpdhNFVjoXPXXLYUVXaRaNPgSXoibiQGZdlXXUOMaQYVeQSSceSbkpYeTIXtpSbZZXlYWWgWXTWfQfsoXXKFahYRWcPOgMYPgQSOUfSdqdTZKHXiaOTbQKdNVVXRXIWWMTpgdVSIVZYRWbSNYTUTdNVNUeUcppaeRIakiVUaSQfUbXiRVP', small: '53108QHmM25M0G0c6500DHHA078558NKB2I87005Z6C72G22H1323M35DD688B277qMFA3A1NZ3531aAr3Ayw8CB510P3L3ARH1bDBH38100CI5DBFc2B013MCN306j6AX353871IKDAFcD750D220NIG6620VW65671133g7R53257Ql105BM5K2K2C27aM5GDGMFAB3017XD020WC8617RbGBhM1230C67885B3r2l20e1D12C2C7CABI5132H35B7DAL3DP2L0G3a0GASy3ADD5CD31Cb063a6GGy23706yDS836R6861B6266aC1y1351D21RN2yG3k5QBL21F12U7A5CCH5X2FK7DZQ8231563733788L7H075HM701QL708W61G6MPaI3KX0I66CB3Q0328W00WCa5M160NK31220c7G1Q6G52MH103601LKKA71HL366BrB51V7A2K66FC2M16419R013q20S6C36B6P3VI86C0F0tPG' },
  { code: 'BF 9', name: 'Bottle filler', steps: ['Take the bottle', 'Rinse it', 'Turn it up', 'Fill it', 'Wipe the neck', 'Set the cap', 'Screw it on', 'Push it out'], ask: 7, fault: 'the cap sits crooked', sec: [19, 24, 21, 33, 17, 22, 26, 15], waits: 2,
    machines: 'B1 B2 B3 B4 D1 D2 D3 F1 F2 F3 F4'.split(' '), secEach: [27, 18, 29, 18, 21, 23, 29, 31, 34, 27, 31], signed: null,
    words: ['screw head', 'The cap sits straight', 'The cap still sits crooked', 'Caps wider than 28 mm sit crooked here.'],
    big: 'JDMKJLEFFICMDRIFGEJJOEJBMJEGGFGHBKHRJKIHIFJJHEMKJNEHGHFJHSPJOFJIIIJEOKIJFIIMIKEIOFJDIGICNFNKNNFIKJFIDOLINCGEMHKHLQINIFDNDMGQJKNHHFNE', small: '63I80CS071BR57wB52711MD150bGSb5A301Q6P1AR5063h32K6Q81P8281X258z2Mz0Iz0Qz0Pz0Lz0Nz0Iz0Iz0Jz0Nz0I6B3770221LQA36v3I3PI6170z1Lz0Hz0Pz0Pz0Kz0Mz0Iz0Iz0Iz0Mz0I27720582U3611GUh815130R73P1PFI1L3P323LDN3HqH7H03ACM2yU01112G66FS052M123FV052B5mGM305XMM3h0H1KR2S705550BB1CF2MLL8B8ANU853AFB3DH72IC8y21ARX8GA23LGC71CABDA182cHBS3136502XR1BbC150IG73382211I23Lr20eX17P3t122KAWB015A3271' },
  { code: 'TL 3', name: 'Tray loader', steps: ['Take the tray', 'Set it down', 'Load it', 'Weigh it', 'Push it out'], ask: 2, fault: 'the tray tips over', sec: [20, 38, 27, 16, 18], waits: 0,
    machines: 'A1 A2 A3 A4 A5 G1 G2 G3 G4'.split(' '), secEach: [41, 37, 42, 29, 37, 45, 40, 37, 37], signed: { week: 50, answer: 'mend' },
    words: ['tray holder', 'The tray stands firm', 'The tray still tips over', 'Wet trays slip here.'],
    big: 'DKDGJHEDEGFDNGGJIGBFGHJCKKEEIHKKJHIHCJDFIDJIAEKGHEHKJCGHHNHJFKBDGEHHGLGCHGGHKGKHCGJDHJDFJFHGDKLJMGECFHMFGLJB', small: 'V0DL1yk313366Pb13aIH81A1l8CX1M2HaMD3PB7W0BIH0Q8BBG0C78y3LW8I0G0QID5130I11DH338N3HP282Ceg336CN2K62580KBbK85AFhG06Cr618C87H82C7N770A' },
  { code: 'LB 2', name: 'Labeller', steps: ['Take the box', 'Turn it', 'Print the label', 'Peel it off', 'Press it on', 'Read the code'], ask: 5, fault: 'the paper tears', sec: [14, 16, 23, 25, 19, 12], waits: 0,
    machines: 'C1 C2 C3 C4 C5 C6 E1 E2 E3 E4 E5 E6 E7 E8'.split(' '), secEach: [12, 25, 14, 11, 17, 14, 23, 24, 21, 19, 26, 17, 24, 22], signed: { week: 48, answer: 'slot' },
    words: ['roller', 'The paper stays whole', 'The paper still tears', 'Thin paper tears here.'],
    big: '778966866AA567A789556567966599AA7697679676B779657677876687775665689655A7887695879766967975767A76569698659679A678A77868A8899886B877668678765687687584698557A797556579A547', small: '6IG1MR12UNS7N0G6oD5QQ0NHIC6H52HD732GM22B27W0Q01D1313A8D8A06D23HD63808DW2HA3HP25D28DaDC5QF26215366N71y15BFo10BR0DU351X37D6AG55AG56A073A121Cy60FIG6blG75W58212Np36223B671CIKF32C7f65P6RbN7S5P020L2621H5A753GH1D1qBL03CN8723HIM05B63A11C36I8q7F7Q362RQD035BA11DM3AC08B6DBB0026832B0113I30C3jI5CHK50B117' },
];
/* until here */

export const FIRST = NOW - 11, WEEKS = Array.from({ length: 12 }, (_, i) => FIRST + i);
const AB = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_-', sum = (l: (number | null)[]) => l.reduce<number>((a, b) => a + (b ?? 0), 0);
const REST = KINDS.map(({ small }) => { const o: number[] = [], z = (n: number) => { while (n--) o.push(0); }; for (let i = 0; i < small.length; i++) { const n = AB.indexOf(small[i]!); if (n > 60) { z(AB.indexOf(small[++i]!)); o.push(AB.indexOf(small[++i]!)); } else if (n > 59) z(12); else { z(Math.floor(n / 5)); o.push((n % 5) + 1); } } return o; });
/** stops of one step in one week, machine by machine. `yours` = how much of the visitor's own letter has arrived: null = it was kept */
export function row(kind: number, week: number, step: number, yours: number | null = 1): (number | null)[] {
  const k = KINDS[kind]!, n = k.machines.length, w = week - FIRST, at = (w * (k.steps.length - 1) + step - (step > k.ask ? 2 : 1)) * n;
  return k.machines.map((_, i) => { const v = step === k.ask ? AB.indexOf(k.big[w * n + i]!) : (REST[kind]![at + i] ?? 0); return kind === YOURS.kind && i === YOURS.machine && yours !== 1 ? (yours === null ? null : Math.round(v * yours)) : v; });
}
/** the three answers: title, what it costs, what the machine says then (or the reason) */
export const ANSWERS = KINDS.map(({ ask, words: [part, good, bad, why] }): Record<Ans, [string, string, string]> => ({ leave: ['Leave it, and say why', 'The factories read your reason.', why!], mend: [`Change the ${part}`, `${good}. Somebody has to drive to every machine.`, `Step ${ask} has a new ${part}.`], slot: ['Clear it from outside', `A slot too small for a hand. ${bad}.`, `Step ${ask} can now be cleared from outside.`] }));
export const total = (kind: number, week: number, step: number, yours: number | null = 1) => sum(row(kind, week, step, yours));
/** the step with the most stops in a week */
export const worst = (kind: number, week: number) => { let b = 1, v = -1; KINDS[kind]!.steps.forEach((_, i) => { const t = total(kind, week, i + 1); if (t > v) { v = t; b = i + 1; } }); return b; };
/** seconds of one stop on one machine */
export const secOf = (kind: number, step: number, machine: number) => { const k = KINDS[kind]!; return step === k.ask ? k.secEach[machine]! : k.sec[step - 1]!; };
export const customers = (kind: number) => [...new Set(KINDS[kind]!.machines.map((m) => m[0]!))];

export const num = (v: number) => (v < 1000 ? String(v) : `${Math.floor(v / 1000)},${String(v % 1000).padStart(3, '0')}`);
/** 37146 seconds = "10 h 19 min": minutes are cut off, under one hour they are rounded */
export const span = (s: number) => { const m = Math.floor(s / 60); return s >= 3600 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${Math.round(s / 60)} min`; };
/** the same for the ear */
export const spoken = (s: number) => span(s).replace(/(\d+) h/, (_, n: string) => `${n} hour${n === '1' ? '' : 's'}`).replace(/(\d+) min/, (_, n: string) => `${n} minute${n === '1' ? '' : 's'}`);
/** weeks run on over the end of the year */
export const after = (w: number, n: number) => (w + n <= LAST ? w + n : w + n - LAST);
/** the week in which the last machine has it, and so the first one says it */
export const due = (a: Ans, kind: number, w = NOW) => (a === 'leave' ? w : a === 'slot' ? after(w, PART) : after(w, PART + Math.ceil(KINDS[kind]!.machines.length / VISITS) - 1));
/** what the engineer expects: stops, seconds each */
export const outlook = (a: Ans, stops: number, sec: number, est: number): [number, number] => (a === 'leave' ? [stops, sec] : a === 'slot' ? [stops, est] : [Math.round(stops / est), sec]);
