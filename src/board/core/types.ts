import type { ComponentType } from 'react';

/* The board as data. A SCENE is one board: the home board, or the inside of
   one project. A STOP is one screen of 1440 x 810 on it. Local coordinates of
   a stop: 0,0 = its centre, 1 unit = 1 px on the artboard. */

export type SceneId = 'home' | 'zeiss' | 'studigo' | 'foureyes' | 'nexuspm' | 'leitstand' | 'klartext' | 'notnow' | 'milli' | 'step4' | 'grey-button';
export interface Pt { x: number; y: number }
export type Vec = Pt & { z: number };
/** x, y, direction in degrees (0 right, 90 down) */
export type Way = [number, number, number];

/** a step inside the stay of a stop, as a share of its scroll length */
export interface Beat { from: number }

export interface StopDef {
  id: string;
  /** short, for the bar */
  name: string;
  /** for screen readers: what this screen is */
  label: string;
  /** width of the artboard, 1440 when left out */
  w?: number;
  /** scroll length of the stay, in px */
  hold: number;
  /** how far the camera walks sideways during the stay */
  pan?: number;
  /** colour of the ground, painted under everything; null = the dotted paper board */
  ground: string | null;
  /** does this ground need light or dark words? */
  tone: 'light' | 'dark';
  /** height of the golden line on this screen, measured from its centre (a screen is 810 high) */
  line?: number;
  /** set by the road: how the line runs through this screen */
  route?: (y: number) => Way[];
  beats?: Beat[];
  View: ComponentType;
}

export interface Finale {
  dot: Pt;
  box: { x0: number; y0: number; x1: number; y1: number };
  holds: [number, number];
  Note: ComponentType;
}

export interface Scene {
  id: SceneId;
  title: string;
  stops: StopDef[];
  pos: Pt[];
  /** the road the camera follows; a straight line when left out */
  road?: { on: (s: number) => Pt; s: number[]; length: number };
  finale?: Finale;
}

/** one project, as the bar, the map, the first screen and the jump know it */
export interface World {
  id: Exclude<SceneId, 'home'>;
  slug: string;
  /** work or research with real people, or a concept from published studies. Decides the group on the first screen, on the map and on the phone */
  kind: 'work' | 'concept';
  name: string;
  Logo: ComponentType;
  /** the question behind it */
  question: string;
  /** two sentences or more: the first says what it is (`plain` in worlds.ts: first screen, strip and map show only this one), the rest how far it was tested */
  proof: string;
  /** what kind of work, and when: the quiet line under the name */
  field: string;
  ground: string;
  /** colour of the pen on this ground */
  ink: string;
  tone: 'light' | 'dark';
  /** its small drawing on the first screen and on the map, 240 x 240, standing on the line */
  Mini: ComponentType<{ done?: boolean }>;
  /** its screen on the board (level 1) */
  board: () => Promise<{ default: ComponentType }>;
  hold?: number;
  line?: number;
  beats?: Beat[];
  /** the project itself (level 2), a page of its own */
  inside: () => Promise<{ default: ComponentType }>;
  /** its piece of the strip on the phone, see src/phone/HOW.md. Without it a simple band stands there */
  phone?: () => Promise<{ default: ComponentType; band?: Band }>;
  /** false until the inside is finished: the old page opens instead */
  ready: boolean;
  /** has an address, but is not shown yet: not on the board, not on the map, not beside the next door */
  hidden?: boolean;
}

/** a cut-out of a plate for the folded strip: point c of the plate lies at `at` (px of a 390 px wide window), z times as large, turned by r degrees. `only` / `fade` = parts of the plate */
export interface Band { plate: string; c: [number, number]; at: [number, number]; z: number; r?: number; only?: string[]; fade?: Record<string, number> }

export interface Place { stop: string; t: number }

export interface View {
  scene: SceneId;
  stop: number;
  beat: number;
  /** stops whose real contents are on screen or next in line, as a bit mask */
  live: number;
  far: boolean;
  /** the visitor moved the board away from the story */
  loose: boolean;
  /** the camera stands still at a stop */
  arrived: boolean;
  /** the first stroke on the first screen is finished */
  opened: boolean;
}

/** what a screen may ask the board, the same on the desktop (camera) and on the phone (flow) */
export interface BoardApi {
  mode: 'camera' | 'flow';
  view: View;
  scene: Scene;
  /** css px per artboard px, before the camera zoom */
  S: number;
  /** css px per artboard px, right now: divide a mouse distance by it */
  q: number;
  dpr: number;
  reduced: boolean;
  intro: number;
  roots: (HTMLElement | null)[];
  subscribe: (f: () => void) => () => void;
  snapshot: () => View;
  /** f gets 0..1 while the visitor scrolls through the stay of a stop */
  onHold: (i: number, f: (t: number) => void) => () => void;
  /** f is called after the window changed its size */
  onSize: (f: () => void) => () => void;
  /** the golden line becomes something on this screen: f gets x from -720 to 720 and says how far the line rises there. null = straight again */
  bend: (i: number, f: ((x: number) => number) | null) => void;
  wake: () => void;
  go: (i: number, beat?: number, instant?: boolean) => void;
  step: (d: 1 | -1) => void;
  place: () => Place;
}
