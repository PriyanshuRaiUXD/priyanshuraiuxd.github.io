import type { BoardApi, Place, Scene, View } from './types';

/* The same board as a normal page: for phones and narrow windows. The screens
   stand below each other in story order, nothing flies, the page scrolls. */
export class Flow implements BoardApi {
  readonly mode = 'flow' as const;
  scene: Scene; view: View; S = 1; q = 1; dpr = 1; reduced = false; intro = 1;
  roots: (HTMLElement | null)[] = [];
  private subs = new Set<() => void>(); private sizes = new Set<() => void>(); private holds = new Map<number, Set<(t: number) => void>>();
  private off: (() => void)[] = []; asleep = false; private kept = 0; onRest: ((p: Place) => void) | null = null; private id = 0;
  constructor(scene: Scene) { this.scene = scene; this.view = { scene: scene.id, stop: 0, beat: 0, live: 0x7fffffff, far: false, loose: false, arrived: true, opened: true }; }
  subscribe = (f: () => void) => { this.subs.add(f); return () => { this.subs.delete(f); }; };
  snapshot = () => this.view;
  private set(v: Partial<View>) { const n = { ...this.view, ...v }; if ((Object.keys(n) as (keyof View)[]).every((k) => n[k] === this.view[k])) return; this.view = n; this.subs.forEach((f) => f()); }
  onHold = (i: number, f: (t: number) => void) => { let s = this.holds.get(i); if (!s) this.holds.set(i, (s = new Set())); s.add(f); return () => { s.delete(f); }; };
  onSize = (f: () => void) => { this.sizes.add(f); return () => { this.sizes.delete(f); }; };
  /** on the phone every screen draws its own piece of the line */
  bends = new Map<number, (x: number) => number>(); private bendSubs = new Set<() => void>();
  bend = (i: number, f: ((x: number) => number) | null) => { if (f) this.bends.set(i, f); else this.bends.delete(i); this.bendSubs.forEach((g) => g()); };
  onBend = (f: () => void) => { this.bendSubs.add(f); return () => { this.bendSubs.delete(f); }; };
  wake = () => this.look();
  mount() {
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; this.dpr = Math.min(2, devicePixelRatio || 1); document.documentElement.style.setProperty('--s', '1');
    const s = () => { if (!this.id && !this.asleep) this.id = requestAnimationFrame(() => { this.id = 0; this.look(); }); }, r = () => { this.sizes.forEach((f) => f()); s(); };
    window.addEventListener('scroll', s, { passive: true }); window.addEventListener('resize', r); this.look();
    return () => { window.removeEventListener('scroll', s); window.removeEventListener('resize', r); this.off.forEach((f) => f()); };
  }
  /** which screen stands in the middle of the window */
  private look() {
    if (this.asleep) return; const mid = innerHeight / 2; let stop = 0;
    this.roots.forEach((el, i) => { if (!el) return; const b = el.getBoundingClientRect(); if (b.top <= mid) stop = i; this.holds.get(i)?.forEach((f) => f(Math.max(0, Math.min(1, -b.top / Math.max(1, b.height - innerHeight))))); });
    this.set({ stop }); this.onRest?.(this.place());
  }
  index(id: string) { const i = this.scene.stops.findIndex((s) => s.id === id); return i >= 0 ? i : id === 'note' || id === 'reveal' ? this.scene.stops.length : 0; }
  place(): Place { return { stop: this.scene.stops[this.view.stop]?.id ?? 'note', t: 0 }; }
  put(p?: Place) { this.go(p ? this.index(p.stop) : 0, 0, true); }
  sleep() { if (this.asleep) return; this.kept = scrollY; this.asleep = true; }
  rise(p?: Place) { this.asleep = false; if (p) this.put(p); else window.scrollTo(0, this.kept); this.look(); }
  go = (i: number, _beat = 0, instant = false) => { const el = this.roots[i]; if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - (i ? 0 : 200), behavior: instant || this.reduced ? 'auto' : 'smooth' }); };
  step = (d: 1 | -1) => this.go(Math.max(0, Math.min(this.roots.length - 1, this.view.stop + d)));
  lock() {}
}
