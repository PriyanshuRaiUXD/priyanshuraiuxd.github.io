import { Loose, onto, rgb } from '../../ui/lines';
import { H, LEVEL, W, wide } from './scene';
import type { BoardApi, Place, Pt, Scene, Vec, View, Way } from './types';

/* The camera: one stage, moved by the native scroll of a tall page. Nothing
   here touches React while things move; React only hears about a new stop, a
   new beat, or a change of what is on screen. The engine shows one SCENE at a
   time and can swap it for another one while the stage is covered. */

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const sine = (t: number) => 0.5 - Math.cos(Math.PI * clamp(t)) / 2;
const out = (t: number) => 1 - (1 - t) ** 3;
const inOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** a wide stop: the camera walks along it, then rests at its end */
const walk = (t: number) => clamp((t - 0.05) / 0.71);

export const TRAVEL = 760;       /* scroll length of the way between two stops */
const LINE = 3.6;                /* width of the golden line, close: a pen */
const LINE_FAR = 820;            /* from far away it opens into a bundle of lines, so it reads as a sign */
const BUNDLE = 17, INK3 = rgb('#24262b'), GOLD3 = rgb('#f4b81c');
const GOLD = '#f4b81c';
const FAR = 0.32;                /* below this the stops become small cards */
const STRIP = 74;                /* half of the strip of board between two grounds */
export const FAR_BASE = 0.16;    /* the far layer is laid out at this size */
export const NOTE_SIZE = 560, NOTE_FAR = 1240;

interface Slot { from: number; to: number }
interface Parts { stage: HTMLElement; world: HTMLElement; far: HTMLElement; canvas: HTMLCanvasElement; dots: HTMLElement; spacer: HTMLElement }

export class Engine implements BoardApi {
  readonly mode = 'camera' as const;
  scene: Scene;
  view: View;
  private subs = new Set<() => void>();
  private holds = new Map<number, Set<(t: number) => void>>();
  private sizes = new Set<() => void>();

  vw = 1440; vh = 810; S = 1; dpr = 1; reduced = false;
  cam: Vec = { x: 0, y: 0, z: 1 };
  private slots: Slot[] = [];
  height = 0;

  private p!: Parts;
  private ctx!: CanvasRenderingContext2D; private dots: CanvasPattern | null = null; private tile = 28;
  roots: (HTMLElement | null)[] = [];
  farDot: HTMLElement | null = null;

  private X: number[] = []; private Y: number[] = []; private IX: number[] = []; private IY: number[] = []; private L: number[] = [];
  private rest: number[] = []; private runs: number[] = []; private total = 0;
  /** first and last point of the straight part inside every screen, and what the line has become there */
  private span: [number, number][] = []; private bends = new Map<number, { f: (x: number) => number; v: Float32Array }>();

  private free = { x: 0, y: 0, z: 1 };           /* what the visitor added to the camera */
  private drag: { id: number; x: number; y: number; on: boolean; vx: number; vy: number; t: number } | null = null;
  private fling = { x: 0, y: 0 };
  private tween: { from: Vec; t0: number; ms: number } | null = null;
  private auto: { from: number; to: number; t0: number; ms: number } | null = null;
  private tip = 0; private busyTip = false;
  intro = 0;                                      /* 0..1, the first stroke */
  /** the last stop the camera stood at: its neighbours are painted while nothing moves */
  private anchor = 0;
  /** the stop that has the keyboard: it and its neighbours stay reachable for the Tab key */
  private held = -9;
  private raf = 0; private last = 0; private lastY = 0; private dir = 1; private idleAt = 0; private wheelAt = 0; private finger = false;
  /** where a running move is going: the next press counts from there */
  private aim: { stop: number; beat: number } | null = null;
  /** no scrolling while the stage is covered or changes its scene */
  locked = false; private lockUntil = 0;
  onRest: ((p: Place) => void) | null = null;
  private off: (() => void)[] = [];

  constructor(scene: Scene) {
    this.scene = scene;
    this.view = { scene: scene.id, stop: 0, beat: 0, live: 3, far: false, loose: false, arrived: true, opened: false };
  }
  private get n() { return this.scene.stops.length; }
  get count() { return this.n + (this.scene.finale ? 2 : 0); }
  get REVEAL() { return this.scene.finale ? this.n : -1; }
  get NOTE() { return this.scene.finale ? this.n + 1 : -1; }
  get q() { return this.S * this.cam.z; }

  /* ── subscriptions ────────────────────────────────────────────────── */
  subscribe = (f: () => void) => { this.subs.add(f); return () => { this.subs.delete(f); }; };
  snapshot = () => this.view;
  onHold = (i: number, f: (t: number) => void) => {
    let set = this.holds.get(i); if (!set) this.holds.set(i, (set = new Set()));
    set.add(f); f(this.holdAt(i)); return () => { set.delete(f); };
  };
  onSize = (f: () => void) => { this.sizes.add(f); return () => { this.sizes.delete(f); }; };
  private holdAt(i: number) { const s = this.slots[i]; return s ? clamp((window.scrollY - s.from) / (s.to - s.from || 1)) : 0; }
  private publish(v: View) {
    const o = this.view;
    if ((Object.keys(v) as (keyof View)[]).every((k) => o[k] === v[k])) return;
    this.view = v; this.subs.forEach((f) => f());
  }

  /* ── life ─────────────────────────────────────────────────────────── */
  mount(p: Parts) {
    this.p = p; this.ctx = p.canvas.getContext('2d')!;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (this.reduced) this.intro = 1;
    this.build(); this.resize();
    const add = <K extends keyof WindowEventMap>(t: K, f: (e: WindowEventMap[K]) => void, o?: AddEventListenerOptions) => {
      window.addEventListener(t, f, o); this.off.push(() => window.removeEventListener(t, f, o));
    };
    add('resize', () => { if (!this.asleep) this.resize(); });
    add('scroll', () => this.wake(), { passive: true });
    add('wheel', (e) => this.onWheel(e), { passive: false });
    add('touchstart', () => { this.auto = null; this.aim = null; this.finger = true; }, { passive: true });
    add('touchend', () => { this.finger = false; this.idleAt = performance.now(); this.wake(); }, { passive: true });
    add('touchcancel', () => { this.finger = false; this.wake(); }, { passive: true });
    add('keydown', (e) => this.onKey(e));
    const s = p.stage, on = <K extends keyof HTMLElementEventMap>(t: K, f: (e: HTMLElementEventMap[K]) => void) => { s.addEventListener(t, f); this.off.push(() => s.removeEventListener(t, f)); };
    on('pointerdown', (e) => this.onDown(e)); on('pointermove', (e) => this.onMove(e)); on('pointerup', (e) => this.onUp(e)); on('pointercancel', (e) => this.onUp(e)); on('focusin', (e) => this.onFocus(e));
    /* the scrollbar appears after the first measuring: measure again */
    const ro = new ResizeObserver(() => { if (!this.asleep && s.clientWidth && (s.clientWidth !== this.vw || s.clientHeight !== this.vh)) this.resize(); });
    ro.observe(s); this.off.push(() => ro.disconnect());
    /* mounted while a project is open: stay asleep, or the magnet would scroll the project */
    if (!this.asleep) { this.snap(); this.frame(performance.now()); }
    return () => { cancelAnimationFrame(this.raf); this.raf = 0; this.off.forEach((f) => f()); this.off = []; };
  }

  /** the board sleeps while a project is open; it wakes up at the same place */
  asleep = false; private kept: Place | null = null;
  sleep() { if (this.asleep) return; this.kept = this.place(); this.asleep = true; this.auto = null; this.tween = null; cancelAnimationFrame(this.raf); this.raf = 0; this.p.spacer.style.height = '0px'; }
  rise(place?: Place) { const p = place ?? this.kept ?? undefined; this.asleep = false; this.resize(); this.put(p); }
  /** put another scene on the stage; the stage is covered while this happens */
  setScene(scene: Scene, place?: Place) {
    this.auto = null; this.tween = null; this.aim = null; this.drag = null; this.held = -9; this.bends.clear();
    this.free = { x: 0, y: 0, z: 1 }; this.fling = { x: 0, y: 0 };
    this.scene = scene; this.roots.length = scene.stops.length; this.intro = 1;
    this.build(); this.slotting(); this.put(place);
  }
  /** jump to a place without any movement */
  put(place?: Place) {
    this.auto = null; this.tween = null; this.aim = null; this.settleFree(); this.idleAt = 0;
    const i = place ? this.index(place.stop) : 0, s = this.slots[Math.max(0, i)]!, t = place?.t ?? 0;
    window.scrollTo(0, Math.round(s.from + (s.to - s.from) * t + (i > 0 && !t ? 2 : 0))); this.lastY = window.scrollY; this.snap(); this.frame(performance.now());
  }
  index(id: string) { const i = this.scene.stops.findIndex((s) => s.id === id); return i >= 0 ? i : id === 'reveal' ? Math.max(0, this.REVEAL) : id === 'note' ? Math.max(0, this.NOTE) : 0; }
  place(): Place { const p = this.pose(window.scrollY); return { stop: this.scene.stops[p.stop]?.id ?? (p.stop === this.NOTE ? 'note' : 'reveal'), t: Math.round(p.t * 1000) / 1000 }; }

  /** centre of a stop on the board */
  at(i: number): Pt { return this.scene.pos[i] ?? this.scene.finale?.dot ?? { x: 0, y: 0 }; }
  wake = () => { if (!this.raf && !this.asleep) { this.last = performance.now(); this.raf = requestAnimationFrame(this.frame); } };

  private slotting() {
    let y = 0; this.slots = [];
    for (let k = 0; k < this.count; k++) {
      const hold = this.scene.stops[k]?.hold ?? this.scene.finale!.holds[k - this.n]!;
      this.slots.push({ from: y, to: y + hold }); y += hold + TRAVEL;
    }
    this.height = y - TRAVEL + this.vh; this.p.spacer.style.height = `${this.height}px`;
  }
  resize() {
    const { stage, canvas, dots } = this.p;
    this.vw = stage.clientWidth; this.vh = stage.clientHeight; this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.S = Math.min(this.vw / W, this.vh / H);
    const root = document.documentElement; root.style.setProperty('--s', String(this.S)); root.style.setProperty('--type', `${(13 / this.S).toFixed(2)}px`); if (this.S < 0.722 && this.vh - H * this.S > 220) root.dataset.small = '1'; else delete root.dataset.small;
    canvas.width = Math.round(this.vw * this.dpr); canvas.height = Math.round(this.vh * this.dpr);
    /* one dot, repeated */
    this.tile = Math.max(8, Math.round(28 * this.S * this.dpr));
    const c = document.createElement('canvas'); c.width = c.height = this.tile;
    const g = c.getContext('2d')!; g.fillStyle = '#b7bdc5'; g.beginPath(); g.arc(this.tile / 2, this.tile / 2, 1.25 * this.S * this.dpr, 0, 7); g.fill();
    this.dots = this.ctx.createPattern(c, 'repeat');
    /* close up the dots are one ready picture, larger than the window, that is only moved */
    const cell = 28 * this.S;
    Object.assign(dots.style, { width: `${Math.ceil(this.vw / 0.74 / cell + 2) * cell}px`, height: `${Math.ceil(this.vh / 0.74 / cell + 2) * cell}px`, backgroundImage: `url(${c.toDataURL()})`, backgroundSize: `${cell}px ${cell}px` });
    this.slotting();
    this.p.far.style.setProperty('--fs', String(this.S * FAR_BASE));
    this.sizes.forEach((f) => f()); this.wake();
  }

  /** the line becomes something on this screen (a curve, a floor, a signature); null = straight again */
  bend = (i: number, f: ((x: number) => number) | null) => {
    const had = this.bends.get(i); if (!f) { if (had) { this.bends.delete(i); this.wake(); } return; }
    const [a, b] = this.span[i] ?? [0, -1], v = had?.v.length === b - a + 1 ? had.v : new Float32Array(Math.max(0, b - a + 1)), cx = this.scene.pos[i]!.x;
    for (let k = a; k <= b; k++) { const x = this.X[k]! - cx, e = smooth(0, 1, (725 - Math.abs(x)) / 60); v[k - a] = f(x) * e; }
    this.bends.set(i, { f, v }); this.wake();
  };
  private lift(k: number) { for (const [i, b] of this.bends) { const [p, q] = this.span[i]!; if (k >= p && k <= q) return b.v[k - p]!; } return 0; }

  /* ── the golden line ──────────────────────────────────────────────── */
  private build() {
    const sc = this.scene, pts: { x: number; y: number; d: number }[] = [], restAt: number[] = [];
    sc.stops.forEach((s, i) => {
      const c = sc.pos[i]!, y0 = s.line ?? LEVEL, half = wide(s) / 2 + 15, r: Way[] = s.route ? s.route(y0) : [[-half, y0, 0], [half, y0, 0]];
      restAt.push(pts.length + 1);                                   /* it waits at the far edge of the screen */
      r.forEach(([x, y, d]) => pts.push({ x: c.x + x, y: c.y + y, d: (d * Math.PI) / 180 }));
    });
    const inside = new Set(restAt);
    const X = [pts[0]!.x], Y = [pts[0]!.y], L = [0], at = [0];
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1]!, b = pts[k]!, d = Math.hypot(b.x - a.x, b.y - a.y), way = Math.atan2(b.y - a.y, b.x - a.x);
      const turn = (u: number) => Math.abs(Math.atan2(Math.sin(u - way), Math.cos(u - way))) * 57.3, n = inside.has(k) ? Math.round(d / 5) : Math.max(4, Math.round(d / 90 + (turn(a.d) + turn(b.d)) / 3));   /* more points where it bends */
      const ax = Math.cos(a.d) * d * 1.1, ay = Math.sin(a.d) * d * 1.1, bx = Math.cos(b.d) * d * 1.1, by = Math.sin(b.d) * d * 1.1;
      for (let j = 1; j <= n; j++) {
        const u = j / n, u2 = u * u, u3 = u2 * u, h0 = 2 * u3 - 3 * u2 + 1, h1 = u3 - 2 * u2 + u, h2 = 3 * u2 - 2 * u3, h3 = u3 - u2;
        const x = h0 * a.x + h1 * ax + h2 * b.x + h3 * bx, y = h0 * a.y + h1 * ay + h2 * b.y + h3 * by, q = X.length - 1;
        L.push(L[q]! + Math.hypot(x - X[q]!, y - Y[q]!)); X.push(x); Y.push(y);
      }
      at.push(X.length - 1);
    }
    this.X = X; this.Y = Y; this.L = L; this.total = L[L.length - 1]!;
    this.rest = restAt.map((k) => L[at[k]!]!); this.span = restAt.map((k) => [at[k - 1]!, at[k]!]);
    for (const [i, b] of [...this.bends]) this.bend(i, b.f);
    /* where the line is once the camera has walked to the end of a wide stop */
    this.runs = sc.stops.map((s, i) => { if (!s.pan) return this.rest[i]!; const x = sc.pos[i]!.x + wide(s) / 2 - 150; let q = at[restAt[i]!]!; while (q < X.length - 1 && X[q]! < x) q++; return L[q]!; });
    /* the same line without its detours: the question mark */
    this.IX = []; this.IY = []; const road = sc.road; if (!road) return;
    let i = 0;
    for (let k = 0; k < X.length; k++) {
      while (i < this.n - 1 && L[k]! > this.rest[i + 1]!) i++;
      const a = this.rest[i]!, sa = road.s[i]!, end = i === this.n - 1, b = end ? this.total : this.rest[i + 1]!, sb = end ? road.length : road.s[i + 1]!;
      const p = road.on(L[k]! <= this.rest[0]! ? 0 : mix(sa, sb, clamp((L[k]! - a) / (b - a || 1))));
      this.IX.push(p.x); this.IY.push(p.y);
    }
  }

  /* ── where the camera belongs at a scroll position ────────────────── */
  private fit(center = 0.5): Vec {
    const b = this.scene.finale!.box, z = Math.min(this.vw / ((b.x1 - b.x0) * this.S), (this.vh - 150) / ((b.y1 - b.y0) * this.S));
    return { x: (b.x0 + b.x1) / 2 - ((center - 0.5) * this.vw) / (this.S * z), y: (b.y0 + b.y1) / 2 + 12 / (this.S * z), z };
  }
  private stand(i: number, t: number): Vec {
    if (i === this.REVEAL) return this.fit(this.vw > 900 ? 0.7 : 0.5);
    if (i === this.NOTE) return { ...this.scene.finale!.dot, z: 1 };
    const s = this.scene.stops[i]!, c = this.scene.pos[i]!;
    return { x: c.x + (s.pan ? mix(-s.pan, s.pan, walk(t)) : 0), y: c.y, z: 1 };
  }
  private pose(y: number) {
    const sc = this.scene, last = this.count - 1;
    let i = 0; while (i < last && y >= this.slots[i + 1]!.from) i++;
    const s = this.slots[i]!, tipAt = (k: number, end = false) => (k < this.n ? (end && sc.stops[k]!.pan ? this.runs[k]! : this.rest[k]!) : this.total);
    if (y <= s.to || i === last) {
      const t = clamp((y - s.from) / (s.to - s.from || 1));
      return { stop: i, t, f: 0, cam: this.stand(i, t), tip: mix(tipAt(i), tipAt(i, true), walk(t)) };
    }
    const f = clamp((y - s.to) / TRAVEL);
    if (this.reduced) { const k = f < 0.5 ? i : i + 1; return { stop: k, t: f < 0.5 ? 1 : 0, f: 0, cam: this.stand(k, f < 0.5 ? 1 : 0), tip: tipAt(k, f < 0.5) }; }
    const a = this.stand(i, 1), b = this.stand(i + 1, 0), tip = mix(tipAt(i, true), tipAt(i + 1), sine(f / 0.86));
    let cam: Vec;
    if (this.scene.finale && i + 1 >= this.REVEAL) cam = this.zoomTo(a, b, sine(f));
    else {
      const e = sine((f - 0.04) / 0.96), dip = (0.24) * Math.sin(Math.PI * e);
      if (sc.road) {
        const ca = sc.pos[i]!, cb = sc.pos[i + 1]!, p = sc.road.on(mix(sc.road.s[i]!, sc.road.s[i + 1]!, e));
        cam = { x: p.x + mix(a.x - ca.x, b.x - cb.x, e), y: p.y + mix(a.y - ca.y, b.y - cb.y, e), z: 1 - dip };
      } else cam = { x: mix(a.x, b.x, e), y: mix(a.y, b.y, e), z: 1 - dip };
    }
    return { stop: f < 0.5 ? i : i + 1, t: f < 0.5 ? 1 : 0, f, cam, tip };
  }
  /** zoom around a fixed point of the screen, so nothing swims */
  private zoomTo(a: Vec, b: Vec, e: number): Vec {
    const z = Math.exp(mix(Math.log(a.z), Math.log(b.z), e));
    const d = 1 / a.z - 1 / b.z, k = Math.abs(d) < 1e-3 ? 1 - e : (1 / z - 1 / b.z) / d;
    return { x: b.x + (a.x - b.x) * k, y: b.y + (a.y - b.y) * k, z };
  }

  /* ── commands ─────────────────────────────────────────────────────── */
  private yOf(i: number, beat = 0) {
    const s = this.slots[i]!, b = this.scene.stops[i]?.beats?.[beat]?.from ?? 0;
    return Math.round(s.from + (s.to - s.from) * (b ? b + 0.02 : 0)) + (i && !b ? 2 : 0);
  }
  go = (i: number, beat = 0, instant = false) => {
    if (this.locked) return;
    i = clamp(i, 0, this.count - 1); const now = this.view.stop, y = this.yOf(i, beat);
    const moving = !!this.tween || (!!this.auto && i !== now);
    this.settleFree(); this.aim = { stop: i, beat };
    if (instant || this.reduced) { this.auto = null; this.aim = null; window.scrollTo(0, y); this.lastY = y; this.snap(); return; }
    if (Math.abs(i - now) <= 1 && this.cam.z > FAR && !moving) { this.glide(y, i === now ? 520 : 1150); return; }
    this.auto = null; this.startTween(1250); window.scrollTo(0, y); this.lastY = y; this.wake();
  };
  /** one beat or stop forward / back */
  step = (d: 1 | -1) => {
    const beats = (k: number) => this.scene.stops[k]?.beats?.length ?? 1, { stop, beat } = this.aim ?? this.view;
    if (this.view.loose) { this.go(this.view.stop, this.view.beat); return; }
    if (d > 0) { if (beat < beats(stop) - 1) this.go(stop, beat + 1); else if (stop < this.count - 1) this.go(stop + 1); }
    else if (beat > 0) this.go(stop, beat - 1);
    else if (stop > 0) this.go(stop - 1, Math.max(0, beats(stop - 1) - 1));
  };
  back() { this.startTween(700); this.settleFree(); this.wake(); }
  private settleFree() { this.free = { x: 0, y: 0, z: 1 }; this.fling = { x: 0, y: 0 }; }
  private startTween(ms: number) { this.tween = this.reduced ? null : { from: { ...this.cam }, t0: performance.now(), ms }; }
  private glide(to: number, ms: number) { this.auto = { from: window.scrollY, to, t0: performance.now(), ms }; this.wake(); }
  private snap() { const p = this.pose(window.scrollY); this.cam = { ...p.cam }; this.tip = this.intro < 1 ? this.rest[0]! * this.intro : p.tip; this.anchor = p.stop; this.wake(); }
  /** hold the page still, for the jump and the map; let go only once the wheel is quiet */
  lock(on: boolean) { this.locked = on; if (!on) this.lockUntil = performance.now() + 160; }

  /* ── input ────────────────────────────────────────────────────────── */
  private onWheel(e: WheelEvent) {
    if (this.asleep) return; const now = performance.now();
    if (this.locked) { if (!(e.target as HTMLElement).closest?.('[data-scroll]')) e.preventDefault(); return; }
    if (now < this.lockUntil) { this.lockUntil = now + 160; e.preventDefault(); return; }
    if (e.ctrlKey || e.metaKey) {                                   /* pinch or ctrl + wheel */
      e.preventDefault(); this.auto = null; this.tween = null;
      this.zoomAt(e.clientX, e.clientY, Math.exp(-clamp(e.deltaY, -60, 60) * 0.0085)); return;
    }
    this.auto = null; this.aim = null; this.wheelAt = now;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.2) {
      e.preventDefault();
      window.scrollBy(0, e.deltaX); this.wake(); return;            /* a swipe to the side goes on as well */
    }
    if (this.free.z !== 1 || Math.hypot(this.free.x, this.free.y) > 1) { this.startTween(620); this.settleFree(); }
    this.wake();
  }
  private zoomAt(cx: number, cy: number, k: number) {
    const z0 = this.cam.z, z = clamp(z0 * k, 0.8, 1.6), base = this.pose(window.scrollY).cam;
    const dx = (cx - this.vw / 2) / this.S, dy = (cy - this.vh / 2) / this.S;
    const x = this.cam.x + dx / z0 - dx / z, y = this.cam.y + dy / z0 - dy / z;
    this.free = { x: x - base.x, y: y - base.y, z: z / base.z }; this.limit(); this.cam = { x: base.x + this.free.x, y: base.y + this.free.y, z }; this.wake();
  }
  /** nobody gets lost: the board can be pushed about one screen away */
  private limit() { this.free.x = clamp(this.free.x, -620, 620); this.free.y = clamp(this.free.y, -360, 360); }
  private onDown(e: PointerEvent) {
    this.held = -9;
    if (this.locked || e.button !== 0 || (e.target as HTMLElement).closest('a,button,input,textarea,select,summary,[data-grab]')) return;
    if (e.pointerType === 'touch') return;                          /* a finger scrolls */
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false, vx: 0, vy: 0, t: performance.now() };
  }
  private onMove(e: PointerEvent) {
    const d = this.drag; if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.on) {
      if (Math.hypot(dx, dy) < 5) return;
      d.on = true; this.auto = null; this.tween = null; this.fling = { x: 0, y: 0 }; this.p.stage.setPointerCapture(d.id); this.p.stage.dataset.drag = '1';
    }
    const now = performance.now(), dt = Math.max(1, now - d.t), k = 1 / this.q;
    this.free.x -= dx * k; this.free.y -= dy * k; this.limit();
    d.vx = mix(d.vx, (-dx * k) / dt, 0.5); d.vy = mix(d.vy, (-dy * k) / dt, 0.5);
    d.x = e.clientX; d.y = e.clientY; d.t = now; this.wake();
  }
  private onUp(e: PointerEvent) {
    const d = this.drag; if (!d || d.id !== e.pointerId) return;
    this.drag = null; delete this.p.stage.dataset.drag;
    if (d.on) this.back();                                          /* the board is elastic: nobody ends in an empty place */
    this.wake();
  }
  private onKey(e: KeyboardEvent) {
    if (this.locked || this.asleep || e.ctrlKey || e.metaKey || e.altKey) return;
    let el = e.target as HTMLElement | null;
    /* a control on a stop that is no longer on screen has nothing to say */
    const home = el?.closest<HTMLElement>('[data-stop]');
    if (home && +home.dataset.stop! !== this.view.stop && e.key !== 'Tab') { el!.blur(); el = null; }
    const tag = el?.tagName ?? '';
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || el?.isContentEditable || el?.getAttribute('role') === 'slider') return;
    const press = tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY';
    /* from the bar straight into the stop on screen */
    if (e.key === 'Tab' && !e.shiftKey && el?.matches('[data-bar-end]')) {
      const f = this.roots[this.view.stop]?.querySelector<HTMLElement>(':is(a, button, input, textarea, summary, [tabindex="0"]):not([disabled])');
      if (f) { e.preventDefault(); f.focus(); } return;
    }
    if (e.repeat && (this.auto || this.tween) && /^(Arrow|Page| )/.test(e.key)) { e.preventDefault(); return; }      /* a held key waits until the camera has arrived */
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && !press && !e.shiftKey)) { e.preventDefault(); this.step(1); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp' || (e.key === ' ' && !press && e.shiftKey)) { e.preventDefault(); this.step(-1); }
    else if (e.key === 'Home') { e.preventDefault(); this.go(0); }
    else if (e.key === 'End') { e.preventDefault(); this.go(this.count - 1); }
    else if (e.key === 'Escape' && this.view.loose) { e.preventDefault(); this.back(); }
  }
  private onFocus(e: FocusEvent) {
    const root = (e.target as HTMLElement).closest<HTMLElement>('[data-stop]'); if (!root || this.locked) return;
    const i = +root.dataset.stop!; this.held = i; this.wake();
    if (i !== this.view.stop && (e.target as HTMLElement).matches(':focus-visible')) this.go(i);
  }

  /* ── one frame ────────────────────────────────────────────────────── */
  private frame = (now: number) => {
    this.raf = 0; if (this.asleep) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - this.last) / 1000)); this.last = now;
    let busy = false;
    if (this.auto) {
      const a = this.auto, k = clamp((now - a.t0) / a.ms);
      window.scrollTo(0, mix(a.from, a.to, a.ms > 700 ? sine(k) : out(k))); if (k >= 1) this.auto = null; busy = true;
    }
    const y = window.scrollY;
    if (Math.abs(y - this.lastY) > 0.5) { this.dir = y > this.lastY ? 1 : -1; this.lastY = y; this.idleAt = now; busy = true; }
    const p = this.pose(y);

    /* never leave anybody halfway between two stops */
    if (p.f > 0 && p.f < 1 && !this.auto && !this.drag && !this.finger) {
      busy = true;
      if (now - this.idleAt > 130 && now - this.wheelAt > 130) {
        const from = this.slots.findIndex((s, i) => y > s.to && (i === this.count - 1 || y < this.slots[i + 1]!.from));
        const ahead = this.dir > 0 ? p.f > 0.08 : p.f > 0.92, to = ahead ? this.slots[from + 1]!.from + 2 : this.slots[from]!.to - 2;
        this.glide(to, 420 + (520 * Math.abs(to - y)) / TRAVEL);
      }
    }

    /* what the visitor adds */
    if (!this.drag && (Math.abs(this.fling.x) > 0.01 || Math.abs(this.fling.y) > 0.01)) {
      this.free.x += this.fling.x * dt * 1000; this.free.y += this.fling.y * dt * 1000; this.limit();
      const k = Math.exp(-dt * 5); this.fling.x *= k; this.fling.y *= k; busy = true;
    }
    const goal = { x: p.cam.x + this.free.x, y: p.cam.y + this.free.y, z: p.cam.z * this.free.z };

    if (this.tween) {
      const k = clamp((now - this.tween.t0) / this.tween.ms), a = this.tween.from, e = inOut(k);
      if (Math.max(a.z / goal.z, goal.z / a.z) > 1.8) this.cam = this.zoomTo(a, goal, e);
      else {
        const far = Math.hypot(a.x - goal.x, a.y - goal.y), dip = clamp(1400 / (far + 600), 0.14, 1);
        this.cam = { x: mix(a.x, goal.x, e), y: mix(a.y, goal.y, e), z: mix(a.z, goal.z, e) * mix(1, dip, Math.sin(Math.PI * k) ** 1.4) };
      }
      if (k >= 1) this.tween = null; busy = true;
    } else if (this.drag?.on || this.reduced) this.cam = { ...goal };
    else {
      const k = 1 - Math.exp(-dt * 14), c = this.cam;
      const d = Math.abs(goal.x - c.x) + Math.abs(goal.y - c.y) + Math.abs(goal.z - c.z) * 1000;
      if (d < 0.15) this.cam = { ...goal }; else { this.cam = { x: mix(c.x, goal.x, k), y: mix(c.y, goal.y, k), z: mix(c.z, goal.z, k) }; busy = true; }
    }

    if (p.f === 0 && (!busy || (p.t > 0.04 && p.t < 0.96))) this.anchor = p.stop;
    const wantTip = this.intro < 1 ? this.rest[0]! * this.intro : p.tip;
    this.busyTip = this.intro < 1 || Math.abs(wantTip - this.tip) > 2;
    if (Math.abs(wantTip - this.tip) > 0.4) { this.tip = this.intro < 1 || this.reduced ? wantTip : mix(this.tip, wantTip, 1 - Math.exp(-dt * 13)); busy = true; } else this.tip = wantTip;

    const far = this.cam.z < FAR, beats = this.scene.stops[p.stop]?.beats ?? [];
    let beat = 0; if (p.f === 0) for (let i = 0; i < beats.length; i++) if (p.t >= beats[i]!.from) beat = i;
    if (p.f > 0) beat = p.f < 0.5 ? Math.max(0, beats.length - 1) : 0;
    if (!this.auto && !this.tween) this.aim = null;
    const loose = Math.hypot(this.free.x, this.free.y) > 60 || Math.abs(this.free.z - 1) > 0.04;
    if (p.f === 0) this.holds.get(p.stop)?.forEach((f) => f(p.t));

    this.paint(far);
    this.publish({ scene: this.scene.id, stop: p.stop, beat, live: this.liveSet(p.stop, far), far, loose, arrived: p.f === 0 && !loose && !this.tween && this.intro >= 1, opened: this.intro >= 1 });
    if (!busy) this.settle(p.stop);
    if (busy) { cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(this.frame); }
  };

  /** everything stands still: remember the place, and take the keyboard away from a stop nobody sees any more */
  private settle(stop: number) {
    if (!this.locked) this.onRest?.(this.place());
    const el = document.activeElement as HTMLElement | null, root = el?.closest<HTMLElement>('[data-stop]');
    if (root && +root.dataset.stop! !== stop && !this.view.loose) { el!.blur(); this.held = -9; }
  }
  private liveSet(stop: number, far: boolean) {
    let m = 0; if (this.held >= 0) for (let i = Math.max(0, this.held - 1); i <= Math.min(this.n - 1, this.held + 1); i++) m |= 1 << i;
    if (far) return m | (this.cam.z < FAR * 0.8 ? 0 : this.view.live);
    const hw = this.vw / 2 / this.q + 60, hh = this.vh / 2 / this.q + 60;
    for (let i = 0; i < this.n; i++) {
      const c = this.scene.pos[i]!, near = i === stop || Math.abs(i - this.anchor) <= 1;
      if ((near && this.cam.z > 0.6) || (Math.abs(c.x - this.cam.x) < hw + wide(this.scene.stops[i]!) / 2 && Math.abs(c.y - this.cam.y) < hh + H / 2 && this.cam.z > 0.45) || i === stop) m |= 1 << i;
    }
    const f = this.scene.finale;
    if (f && (stop > this.n - 1 || Math.max(this.anchor, this.held) >= this.n - 1 || Math.abs(f.dot.y - this.cam.y) < hh + 400)) m |= 1 << this.NOTE;
    return m;
  }

  private pointAt(l: number, k: number) {
    const L = this.L; if (!this.IX.length) k = 0; let a = 0, b = L.length - 1;
    while (b - a > 1) { const m = (a + b) >> 1; if (L[m]! <= l) a = m; else b = m; }
    const u = clamp((l - L[a]!) / (L[b]! - L[a]! || 1)), g = (P: number[], I: number[]) => { const v = mix(P[a]!, P[b]!, u); return k ? mix(v, mix(I[a]!, I[b]!, u), k) : v; };
    return { x: g(this.X, this.IX), y: g(this.Y, this.IY), i: a };
  }

  /** the ground under everything. It has no size: it always fills the window. */
  private ground(ox: number, oy: number, w: number, h: number) {
    const { x, y, z } = this.cam, sc = this.scene, g = this.ctx, d = this.dpr, q = this.q, pos = sc.pos, col = (i: number) => sc.stops[i]!.ground;
    if (sc.finale && z < 0.6) return;
    let k = 0, best = Infinity; for (let i = 0; i < this.n; i++) { const e = (pos[i]!.x - x) ** 2 + (pos[i]!.y - y) ** 2; if (e < best) { best = e; k = i; } }
    const c = col(k); if (c) { g.fillStyle = c; g.fillRect(0, 0, w, h); }
    const reach = Math.hypot(w, h);
    for (const j of [k - 1, k + 1]) {
      if (j < 0 || j >= this.n || (!c && !col(j))) continue;
      const a = pos[k]!, b = pos[j]!, dir = Math.atan2(b.y - a.y, b.x - a.x), C = Math.cos(dir), D = Math.sin(dir), half = Math.hypot(b.x - a.x, b.y - a.y) / 2;
      /* a window that is taller or wider than a screen would show the ground of the neighbour while the camera stands: there it waits outside, and comes to its place on the way */
      const out = Math.max(0, (Math.abs(C) * this.vw + Math.abs(D) * this.vh) / 2 / this.S - half + STRIP + 8) * (1 - smooth(0, 0.7, ((x - a.x) * C + (y - a.y) * D) / half)), mx = a.x + C * (half + out), my = a.y + D * (half + out);
      if (((mx - x) * C + (my - y) * D - STRIP) * q * d > reach / 2) continue;
      g.save(); g.translate((mx * q + ox) * d, (my * q + oy) * d); g.rotate(dir);
      const s = STRIP * q * d;
      if (c) { g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fillRect(-s, -reach, reach * 2, reach * 2); g.globalCompositeOperation = 'source-over'; }
      if (col(j)) { g.fillStyle = col(j)!; g.fillRect(s, -reach, reach * 2, reach * 2); }
      g.restore();
    }
  }

  private sides = new Loose(); private core = new Loose();
  /** the golden line and, the further away the camera is, more and more fine lines beside it: together they engrave the question mark */
  private fan(px: (i: number) => number, py: (i: number) => number, last: number, tx: number, ty: number, width: number, e: number) {
    const d = this.dpr, Q: number[] = [], add = (x: number, y: number, end = false) => { const k = Q.length; if (!k || end || Math.hypot(x - Q[k - 2]!, y - Q[k - 1]!) > 7) Q.push(x, y); }; for (let i = 0; i <= last; i++) add(px(i) / d, py(i) / d); add(tx / d, ty / d, true);
    const n = Q.length / 2, S = this.sides.clear(), C = this.core.clear(), wide = width / d; if (n < 3) return false; const len = [0], NX: number[] = [], NY: number[] = []; for (let i = 1; i < n; i++) len.push(len[i - 1]! + Math.hypot(Q[i * 2]! - Q[i * 2 - 2]!, Q[i * 2 + 1]! - Q[i * 2 - 1]!));
    for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), x = Q[b * 2]! - Q[a * 2]!, y = Q[b * 2 + 1]! - Q[a * 2 + 1]!, l = Math.hypot(x, y) || 1; NX.push(-y / l); NY.push(x / l); }
    const total = len[n - 1]!; for (let j = 0; j < BUNDLE; j++) {
      const o = (j / (BUNDLE - 1)) * 2 - 1, gold = j === (BUNDLE - 1) / 2, L = gold ? C : S, off = (o * wide) / 2, cut = gold ? 0 : (wide / 2) * (1 - Math.sqrt(Math.max(0, 1 - o * o))) + (j % 2) * wide * 0.05; let pen = false;
      for (let i = 0; i < n; i++) { if (len[i]! < cut || len[i]! > total - cut) { pen = false; continue; } const x = Q[i * 2]! + NX[i]! * off, y = Q[i * 2 + 1]! + NY[i]! * off; if (pen) L.line(x, y); else L.move(x, y, gold ? mix(LINE * this.S, 4.2, e) : Math.abs(o) > 0.99 ? 1.5 : j % 2 ? 0.7 : 1); pen = true; }
    }
    return onto(this.ctx, (G) => { G.set('fan', S.data, S.n, true); G.set('core', C.data, C.n, true); const m = [1, 0, 0, 1, 0, 0] as [number, number, number, number, number, number]; G.draw('fan', { m, color: INK3, alpha: 0.9 * smooth(0.25, 0.8, e) }); G.draw('core', { m, color: GOLD3, over: true }); });
  }
  private paint(far: boolean) {
    const { x, y, z } = this.cam, S = this.S, q = S * z, d = this.dpr, { world, far: farEl, dots } = this.p;
    let ox = this.vw / 2 - x * q, oy = this.vh / 2 - y * q;
    if (z === 1) { ox = Math.round(ox * d) / d; oy = Math.round(oy * d) / d; }      /* sharp text when still */
    world.style.transform = `translate3d(${ox}px,${oy}px,0) scale(${z})`;

    const farOn = !!this.scene.finale && z < 0.72;
    farEl.style.visibility = farOn ? 'visible' : 'hidden';
    if (farOn) {
      farEl.style.transform = `translate3d(${ox}px,${oy}px,0) scale(${z / FAR_BASE})`;
      if (this.farDot) this.farDot.style.transform = `translate(-50%,-50%) scale(${mix(1, NOTE_SIZE / NOTE_FAR, smooth(0.16, 0.5, z))})`;
    }

    const g = this.ctx, w = this.p.canvas.width, h = this.p.canvas.height;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
    const near = z >= 0.74 && z <= 1.0001; dots.style.visibility = near ? 'visible' : 'hidden';
    if (near) {
      const c = 28 * q, m = (v: number) => (((v % c) + c) % c) - c;
      dots.style.transform = `translate3d(${m(ox - 14 * q).toFixed(2)}px,${m(oy - 14 * q).toFixed(2)}px,0) scale(${z})`;
    } else if (this.dots) {
      let step = 28 * q * d; while (step < 15 * S * d) step *= 2;
      const k = step / this.tile, big = step / (28 * q * d);
      this.dots.setTransform(new DOMMatrix([k, 0, 0, k, (ox - 14 * big * q) * d, (oy - 14 * big * q) * d]));
      g.fillStyle = this.dots; g.fillRect(0, 0, w, h);
    }
    this.ground(ox, oy, w, h);
    /* the line */
    if (this.tip > 1) {
      const e = this.IX.length && z < 0.5 ? 1 - smooth(0.12, 0.5, z) : 0, lw = Math.exp(mix(Math.log(LINE), Math.log(LINE_FAR), e)) * q * d;
      const px = (i: number) => ((e ? mix(this.X[i]!, this.IX[i]!, e) : this.X[i]!) * q + ox) * d, py = (i: number) => (((e ? mix(this.Y[i]!, this.IY[i]!, e) : this.Y[i]!) - (this.bends.size ? this.lift(i) * (1 - e) : 0)) * q + oy) * d;
      const t = this.pointAt(this.tip, e), pad = lw;
      g.lineJoin = 'round'; g.lineCap = 'round';
      const path = new Path2D(); let pen = false;
      for (let i = 0; i <= t.i; i++) {
        const a = px(i), b = py(i), n = Math.min(i + 1, t.i), a2 = px(n), b2 = py(n), m = Math.max(i - 1, 0), a0 = px(m), b0 = py(m);
        const seen = Math.max(a, a2, a0) > -pad && Math.min(a, a2, a0) < w + pad && Math.max(b, b2, b0) > -pad && Math.min(b, b2, b0) < h + pad;
        if (!seen) { pen = false; continue; }
        if (pen) path.lineTo(a, b); else path.moveTo(a, b); pen = true;
      }
      const tx = (t.x * q + ox) * d, ty = (t.y * q + oy) * d; if (pen) path.lineTo(tx, ty);
      if (!e || !this.fan(px, py, t.i, tx, ty, lw, e)) { g.strokeStyle = GOLD; g.lineWidth = e ? Math.max(3 * d, lw * 0.08) : lw; g.stroke(path); }
      if (!far && this.busyTip && pen) { g.fillStyle = GOLD; g.beginPath(); g.arc(tx, ty, 5.5 * q * d, 0, 7); g.fill(); }      /* the tip of the pen */
    }
  }
}
