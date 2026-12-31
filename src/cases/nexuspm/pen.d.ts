/* the drawings of the story, cut by rule: see pen.js */
type Pt = readonly number[];
export const W: number, H: number, DECK: number, BX: number, HOLE: number;
export function r1(v: number): number; export function hand(i: number): number; export function each(n: number, f: (i: number) => string): string;
export function path(d: string, k?: string, more?: string): string; export function box(pts: Pt[], k?: string): string; export function at(x: number, y: number, s: string, inner?: string, k?: number, more?: string): string;
export function hatch(poly: Pt[], deg: number, gap: number, o?: { cut?: number; k?: string; from?: number; to?: number; seed?: number }): string;
export function frame(o?: { rail?: boolean; key?: boolean }): string; export function piece(): string; export function bridge(x: number, y: number, full?: boolean): string;
export function tree(x: number, y: number, r: number, seed?: number): string; export function bank(edge: number, top: number, low: number, side?: number, far?: number): string; export function water(y: number, x0?: number, x1?: number): string; export function hills(y: number): string;
export function crane(o?: { rope?: number; ground?: number; load?: string; swing?: number }): { svg: string; ground: number; x: number };
export function slung(y: number): string; export function carousel(): string; export function desk(y: number, o?: { x0?: number; x1?: number; h?: number }): string;
export function person(plate: unknown, k: number): string; export function chair(): string; export function man(pose?: string): string;
export function rain(x0: number, x1: number, y0: number, y1: number, n?: number): string; export function snow(x0: number, x1: number, y0: number, y1: number, n?: number): string; export function sun(x: number, y: number, r: number): string; export function telephone(): string;
export function signPiece(k?: number): string; export function signCarousel(k?: number): string; export function signCrane(k?: number, load?: number | boolean): string;
export function craneParts(o?: { rope?: number; ground?: number }): { jib: string; body: string; hook: string; tip: [number, number]; foot: [number, number]; top: [number, number] };
export function manParts(pose?: string): { body: string; head: string }; export function ghost(): string; export function land(right?: boolean): string; export function half(side: number): string;
export function face(k: string): string; export const DESKS: string[][];
/** the measures of a tool: its frame (x y w h), the left edge of the first day (gx) and the width of a day (dw), the top of the rows, the height of a row and of a bar, where the heads (hx), the ticks (kx) and the title (tx, ty) stand, how far into a bar its sign stands (sx), which rows are only thin bars, where each row lies (ys) and where the rows end (low) */
export interface Measures { x: number; y: number; w: number; h: number; gx: number; dw: number; top: number; rh: number; bh: number; hx: number; kx: number; tx: number; ty: number; sx: number; thin: number[]; th: number; gap: number; bulge: number; ys: number[]; low: number }
export const TOOL: Measures, TOOL9: Measures, TOOL4: Measures;
export function tool(look: number, from: number, to: number, main?: number[], title?: string, G?: Measures): string;
