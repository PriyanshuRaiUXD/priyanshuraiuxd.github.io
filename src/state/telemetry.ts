import { useSyncExternalStore } from 'react';

/* Render telemetry. The 3D scene writes into this object every frame and
   publishes four times a second, so the HUD shows real numbers without
   React re-rendering at 60 Hz. Pointer and scroll input live here too,
   because the scene and the HUD both read them. */

export interface Telemetry {
  mode: 'webgl' | 'lite' | 'static';
  fps: number;
  ms: number;
  calls: number;
  tris: number;
  dpr: number;
  az: number;
  el: number;
}

const state: Telemetry = { mode: 'static', fps: 0, ms: 0, calls: 0, tris: 0, dpr: 1, az: 0, el: 0 };
let snapshot: Telemetry = { ...state };
const subs = new Set<() => void>();
let last = 0;

export function reportTelemetry(patch: Partial<Telemetry>, now = performance.now(), force = false) {
  Object.assign(state, patch);
  if (!force && now - last < 250) return;
  last = now;
  snapshot = { ...state };
  subs.forEach((fn) => fn());
}

const subscribe = (fn: () => void) => { subs.add(fn); return () => { subs.delete(fn); }; };
export const useTelemetry = (): Telemetry => useSyncExternalStore(subscribe, () => snapshot);

/* ── raw input, read inside the render loop (never through React) ───────── */
export const input = {
  /** pointer in normalised device coordinates, -1..1 */
  x: 0,
  y: 0,
  /** smoothed pointer speed, roughly 0..1 */
  vel: 0,
  /** hero scroll progress 0..1 */
  scroll: 0,
  /** screen position (0 top .. 1 bottom) of the three tiers, written by the scene */
  tierY: [0.3, 0.48, 0.66] as [number, number, number],
};

let px = 0, py = 0, pt = 0;
export function trackPointer(e: PointerEvent) {
  const now = performance.now();
  const dt = Math.max(1, now - pt);
  const speed = Math.hypot(e.clientX - px, e.clientY - py) / dt; // px per ms
  px = e.clientX; py = e.clientY; pt = now;
  input.x = (e.clientX / window.innerWidth) * 2 - 1;
  input.y = -((e.clientY / window.innerHeight) * 2 - 1);
  input.vel = Math.min(1, input.vel + Math.min(speed, 4) * 0.08);
}
