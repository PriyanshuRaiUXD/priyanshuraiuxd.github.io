import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from '../lib/router';
import { THESIS } from '../data/profile';
import { usePhone } from '../phone/when';
import { calmMotion, useLoop, useSticky, useVisible } from '../ui/kit';
import { Lines, Loose, rgb, type M } from '../ui/lines';
import { Do } from './Do';
import { AT, bring, clamp, CROWN, house as h, inWorld, LETTER, mix, onWay, smooth, type Name, type P2, type World } from './world';

/* Six short chapters, one drawing. The golden line is the way: a cable over a
   street in Pune, a flight, the crown on the church of Siegen, a beam of a
   house that turns out to be a form, a bridge, the Alps behind Munich. Then
   the camera goes back to Siegen, steps out of a window into a room, and stops
   in front of an empty screen. The next part of the page writes itself on that
   screen, and the camera moves into it. */
interface Cam { x: number; y: number; z: number }
const INK = rgb('#17181b'), GOLD = rgb('#f4b81c'), KM = 6735, TONES = 320;
const S0 = AT.siegen[0], M0 = AT.munich[0], B0 = AT.bridge[0], N = AT.now, HOUSE = inWorld('siegen', [912, 500]);
const desk = (x: number, y: number): P2 => [N[0] + x * N[2], N[1] + y * N[2]], SCREEN = desk(600, 348.5);
/* where the camera stands: at this share of the scroll, over this point of the world, so large. Between two keys it travels */
const KEYS: [number, Cam][] = [
  [0, { x: 600, y: 398, z: 1 }], [0.115, { x: 640, y: 398, z: 1 }], [0.165, { x: 1500, y: 300, z: 0.92 }], [0.23, { x: 2350, y: 292, z: 0.92 }], [0.3, { x: S0 + 510, y: 344, z: 0.96 }], [0.335, { x: S0 + 520, y: 344, z: 0.96 }], [0.4, { x: HOUSE[0] + 20, y: HOUSE[1] - 12, z: 1.62 }], [0.515, { x: HOUSE[0] + 20, y: HOUSE[1] - 12, z: 1.62 }],
  [0.565, { x: B0 + 480, y: 440, z: 0.96 }], [0.63, { x: M0 + 560, y: 396, z: 1 }], [0.745, { x: M0 + 640, y: 396, z: 1 }], [0.8, { x: S0 + 330, y: 344, z: 0.96 }], [0.885, { x: S0 + 350, y: 344, z: 0.96 }], [0.94, { x: desk(600, 0)[0], y: desk(0, 398)[1], z: 0.415 }], [0.964, { x: desk(600, 0)[0], y: desk(0, 398)[1], z: 0.42 }],
];
const KEYS_P: [number, Cam][] = [
  [0, { x: 330, y: 420, z: 0.86 }], [0.115, { x: 820, y: 420, z: 0.86 }], [0.165, { x: 1500, y: 250, z: 0.72 }], [0.23, { x: 2350, y: 260, z: 0.72 }], [0.3, { x: S0 + 366, y: 330, z: 0.8 }], [0.335, { x: S0 + 380, y: 330, z: 0.8 }], [0.4, { x: HOUSE[0] - 5, y: HOUSE[1] - 40, z: 1.02 }], [0.515, { x: HOUSE[0] - 5, y: HOUSE[1] - 40, z: 1.02 }],
  [0.565, { x: B0 + 480, y: 470, z: 0.74 }], [0.63, { x: M0 + 560, y: 398, z: 0.84 }], [0.745, { x: M0 + 760, y: 398, z: 0.84 }], [0.8, { x: S0 + 300, y: 334, z: 0.8 }], [0.885, { x: S0 + 330, y: 334, z: 0.8 }], [0.94, { x: desk(560, 0)[0], y: desk(0, 398)[1], z: 0.23 }], [0.964, { x: desk(600, 0)[0], y: desk(0, 398)[1], z: 0.24 }],
];
const ease = (t: number) => t * t * (3 - 2 * t);
function camera(t: number, keys: typeof KEYS, last: Cam): Cam {
  const all: typeof KEYS = [...keys, [0.997, last]]; let i = 0; while (i < all.length - 1 && t > all[i + 1]![0]) i++; const [t0, a] = all[i]!, b = all[i + 1]; if (!b || t <= t0) return a;
  const u = ease(clamp((t - t0) / (b[0] - t0))), z = Math.exp(mix(Math.log(a.z), Math.log(b[1].z), u)), k = Math.abs(a.z - b[1].z) < 0.12 ? u : (1 / z - 1 / a.z) / (1 / b[1].z - 1 / a.z); return { x: mix(a.x, b[1].x, k), y: mix(a.y, b[1].y, k), z };
}
/** when each chapter begins, and where it stands still for people who want no motion */
const STEP = [0, 0.125, 0.285, 0.545, 0.782, 0.892], STILL = [0.09, 0.2, 0.49, 0.7, 0.88, 0.958];
const NAME = 'PRIYANSHU';
/** how many windows of scrolling lead to which point of the way: every chapter gets the time it needs to be read */
const PACE: [number, number][] = [[0, 0], [0.95, 0.125], [1.85, 0.285], [3.6, 0.545], [5, 0.765], [5.95, 0.888], [6.5, 0.94], [7.15, 0.962], [7.95, 1]], LONG = PACE[PACE.length - 1]![0];
const warp = (v: number, a: 0 | 1) => { const b = 1 - a; let i = 0; while (i < PACE.length - 2 && v > PACE[i + 1]![a]!) i++; const p = PACE[i]!, q = PACE[i + 1]!; return mix(p[b]!, q[b]!, clamp((v - p[a]!) / (q[a]! - p[a]!))); };

interface Tag { x: number; y: number; dx: number; dy: number; a?: 'r'; t: string; p?: string; in: [number, number]; on?: 'p' | 'd'; /** the pointer falls straight down, the words lie below it */ v?: true }
const TAGS: Tag[] = [
  { x: 398, y: 402, dx: -250, dy: -96, a: 'r', t: 'Shaniwar Wada', p: 'the old palace of Pune', in: [-1, 0.13], on: 'd' },
  { x: 250, y: 500, dx: 0, dy: 178, t: 'Shaniwar Wada', p: 'the old palace of Pune', in: [-1, 0.05], on: 'p' },
  { x: S0 + 352, y: 74, dx: 74, dy: 24, t: 'Krönchen', p: 'the little crown of Siegen', in: [0.29, 0.352], on: 'd' },
  { x: S0 + 366, y: 76, dx: 34, dy: 34, t: 'Krönchen', p: 'the little crown', in: [0.29, 0.352], on: 'p' },
  { x: h(0.5, 6.8)[0], y: h(0, 6.8)[1], dx: -96, dy: -30, a: 'r', t: 'Name', p: 'one letter per box', in: [0.42, 0.53], on: 'd' },
  { x: h(8.5, 4.1)[0], y: h(0, 4.1)[1], dx: 330, dy: 6, t: 'Zutreffendes bitte ankreuzen', p: 'Tick what applies', in: [0.45, 0.53], on: 'd' },
  { x: h(9, 3.66)[0], y: h(0, 3.66)[1], dx: -150, dy: 144, v: true, t: 'Zutreffendes bitte ankreuzen', p: 'Tick what applies', in: [0.45, 0.53], on: 'p' },
];

export function Stage({ full, onFull, onArrive }: { /** the screen is no longer empty */ full: boolean; onFull: () => void; /** the camera is all the way in. `over`: without motion the next part simply comes from below */ onArrive: (v: boolean, over: boolean) => void }) {
  const phone = usePhone(), ph = useRef(phone); ph.current = phone;
  const canvas = useRef<HTMLCanvasElement>(null), stage = useRef<HTMLDivElement | null>(null), km = useRef<HTMLSpanElement>(null), pic = useRef<HTMLParagraphElement>(null), tags = useRef<HTMLOListElement>(null), ghost = useRef<HTMLDivElement>(null), told = useRef({ full: false, on: null as boolean | null }), gl = useRef<Lines | null>(null), words = useRef<HTMLDivElement>(null), [step, setStep] = useState(0), [see, on] = useVisible<HTMLDivElement>(0.02);
  const st = useRef({ t: 0, want: 0, into: 0, wantInto: 0, W: 0, H: 0, S: 1, yc: 0, foot: 0, key: '', fade: {} as Partial<Record<Name, number>>, w: { x: {}, way: null, plate: {}, part: {} } as World, gold: new Loose(), thin: new Loose() });
  const sec = useSticky<HTMLElement>((raw, into) => { const t = warp(raw * LONG, 0), s = st.current, there = raw > 0.9988, slow = calmMotion(); let k = 0; STEP.forEach((v, i) => { if (t >= v) k = i; }); s.want = slow ? STILL[k]! : t; s.wantInto = into; setStep(k); if (stage.current) stage.current.dataset.end = t > 0.969 && !slow ? '1' : '';
    if (there && !slow && s.gold) s.t = Math.max(s.t, 0.9999); if (t > 0.955 && !told.current.full) { told.current.full = true; onFull(); } if (there !== told.current.on) { told.current.on = there; if (there && !slow && ghost.current) ghost.current.style.visibility = 'hidden'; else s.key = ''; onArrive(there, slow); } });

  /* the first town before anybody arrives, the others in the order of the way */
  useEffect(() => {
    let go = true; const L = (gl.current = Lines.on(canvas.current!)); if (!L) return;
    void (async () => { for (const n of ['pune', 'siegen', 'munich', 'sky', 'plane', 'bridge', 'now'] as Name[]) { if (!go) return; try { await bring(n, st.current.w, L); st.current.key = ''; } catch { /* the others still come */ } await new Promise((r) => setTimeout(r, 30)); } })();
    /* once the letters are there the words may be taller than before */
    void document.fonts.ready.then(() => { st.current.W = 0; });
    return () => { go = false; gl.current?.end(); gl.current = null; };
  }, []);
  const size = () => {
    const s = st.current, el = stage.current!, W = el.clientWidth, H = el.clientHeight; if (W === s.W && H === s.H) return; s.W = W; s.H = H; s.key = ''; gl.current!.size(W, H, Math.min(2, devicePixelRatio || 1));
    /* the picture gets what the words leave over: the longest chapter is measured, never guessed, and below stays a line for the counter */
    const box = words.current!, low = [...box.children].reduce((v, c) => Math.max(v, (c as HTMLElement).offsetHeight), 0) + box.offsetTop; el.style.setProperty('--low', `${low}px`);
    if (ph.current) { const top = Math.max(268, low + 14), room = H - top - 26; s.S = Math.min(W / 390, Math.max(0.5, room / 400)); s.yc = top + room / 2; return; } /* in a narrow window the bar of the page lies below: the picture ends above it */
    const bar = document.querySelector('.b-bar-in')?.getBoundingClientRect(); s.foot = bar && bar.height > 0 && bar.top > H / 2 ? H - bar.top + 2 : 0; const top = low + 16, room = Math.max(90, H - top - 42 - s.foot); s.yc = top + room / 2; s.S = Math.min(room / 572, (W * 0.96) / 1420);
  };

  useLoop(on, (_, dt) => {
    const s = st.current, L = gl.current; if (!L || L.lost) return; size(); const calm = calmMotion(), k = calm ? 1 : 1 - Math.exp(-dt * (s.want > 0.965 ? 14 : 7.5)); if (Math.abs(s.want - s.t) > 0.1) s.t = s.want - Math.sign(s.want - s.t) * 0.1; s.t += (s.want - s.t) * k; s.into += (s.wantInto - s.into) * k; if (Math.abs(s.want - s.t) < 2e-5) s.t = s.want; if (Math.abs(s.wantInto - s.into) < 1e-3) s.into = s.wantInto;
    const { t, W, H, S, w } = s, key = `${t.toFixed(5)}:${s.into.toFixed(3)}:${W}:${H}:${Object.keys(w.part).length}`; if (key === s.key) return; s.key = key;
    const sw = 456 * N[2], sh = 285 * N[2], end: Cam = { x: SCREEN[0], y: SCREEN[1], z: Math.max(W / sw, H / sh, (2 * s.yc) / sh, (2 * (H - s.yc)) / sh) * 1.04 / S }, c = camera(t, ph.current ? KEYS_P : KEYS, end), Z = S * c.z, yc = s.yc, thick = (c.z > 1 ? c.z ** -0.4 : 1) * 1.18;
    const mat = (n: Name): M => { const [x, y, q] = AT[n]; return [Z * q, 0, 0, Z * q, W / 2 + Z * (x - c.x), yc + Z * (y - c.y)]; }, world: M = [Z, 0, 0, Z, W / 2 - Z * c.x, yc - Z * c.y], at = (x: number, y: number): P2 => [W / 2 + Z * (x - c.x), yc + Z * (y - c.y)];
    const seen = (n: Name, a = -270, b = 1470) => { const x0 = at(inWorld(n, [a, 0])[0], 0)[0], x1 = at(inWorld(n, [b, 0])[0], 0)[0]; return x1 > -20 && x0 < W + 20; };
    const plate = (n: Name, p: number, alpha = 1, o: { only?: string[]; not?: string[] } = {}) => { const part = w.part[n]; if (!part || p <= 0 || alpha < 0.004) return; const m = mat(n); for (const [name, [a, b]] of part) if ((!o.only || o.only.includes(name)) && !o.not?.includes(name)) L.draw(n, { m, color: INK, p, alpha, thick, from: a, to: b, least: 0.5 }); };
    L.clear();

    /* ── ink ── */
    const room = smooth(0.888, 0.93, t), town = 1 - smooth(0.885, 0.925, t);
    if (seen('pune')) plate('pune', clamp(0.1 + 0.9 * s.into ** 1.4 + t * 6));
    if (seen('sky', -200, 1200) && t < 0.33) plate('sky', smooth(0.09, 0.21, t), 1 - smooth(0.27, 0.325, t));
    if (seen('siegen')) { const p = smooth(0.2, 0.325, t); plate('siegen', p, town * (1 - 0.4 * smooth(0.36, 0.41, t) * (1 - smooth(0.52, 0.55, t))), { not: ['house'] }); plate('siegen', smooth(0.21, 0.345, t), town, { only: ['house'] }); }
    if (seen('bridge', -200, 1200) && t < 0.8) plate('bridge', smooth(0.505, 0.575, t));
    if (seen('munich') && t < 0.8) { plate('munich', smooth(0.545, 0.645, t), 1, { not: ['ridge'] }); }
    if (room > 0) plate('now', smooth(0.885, 0.945, t), room);

    /* ── gold ── */
    const way = w.way, g = s.gold.clear(), px = (v: number) => v / Z, width = ph.current ? 3 : 3.4;
    if (way && town > 0.01 && t < 0.93) {
      const A = way.at, len = [[0, A.pole * (0.25 + 0.75 * s.into)], [0.02, A.pole], [0.115, A.pole + 330], [0.27, A.crown], [0.33, A.crown + 40], [0.405, A.left], [0.45, A.right], [0.515, A.right + 80], [0.575, A.deck], [0.65, A.end]] as const; let i = 0; while (i < len.length - 1 && t > len[i + 1]![0]) i++; const a = len[i]!, b = len[i + 1], u = b ? clamp((t - a[0]) / (b[0] - a[0])) : 0, head = b ? mix(a[1], b[1], i === 3 || i === 6 ? u : ease(u)) : a[1];
      const fly = smooth(0.118, 0.135, t) * (1 - smooth(0.25, 0.268, t)), tip = head - 172 * fly; const x0 = c.x - W / 2 / Z - 30, x1 = c.x + W / 2 / Z + 30; let open = false;
      for (let j = 1; j < way.p.length && way.s[j - 1]! < tip; j++) { const p0 = way.p[j - 1]!, p1 = way.p[j]!; if ((p0[0] < x0 && p1[0] < x0) || (p0[0] > x1 && p1[0] > x1) || way.hide.some(([m, n]) => way.s[j]! > m && way.s[j - 1]! < n)) { open = false; continue; } const e = way.s[j]! > tip ? (tip - way.s[j - 1]!) / (way.s[j]! - way.s[j - 1]!) : 1; if (!open) { g.move(p0[0], p0[1], width); open = true; } g.line(mix(p0[0], p1[0], e), mix(p0[1], p1[1], e)); }
      L.set('gold', g.data, g.n, true); L.draw('gold', { m: world, color: GOLD, thick: px(1), alpha: town, over: true });
      /* the aeroplane carries the line */
      if (fly > 0.01 && w.part.plane) { const [x, y, r] = onWay(way, head), q = Z * 0.86, f = r - 0.13, cs = Math.cos(f) * q, sn = Math.sin(f) * q, o = at(x, y); L.draw('plane', { m: [cs, sn, -sn, cs, o[0] - cs * 226 + sn * 84, o[1] - sn * 226 - cs * 84], color: INK, alpha: fly, least: 0.4 }); }
      if (km.current) { const f = clamp((head - A.pole - 330) / (A.crown - A.pole - 330)), v = String(Math.round(KM * f)).replace(/\B(?=(\d{3})+$)/g, ','); if (km.current.textContent !== v) km.current.textContent = v; }
      /* the crown: the first thing the line draws in Siegen */
      const cr = smooth(0.268, 0.3, t); if (cr > 0) { const o = inWorld('siegen', w.x.siegen!.crown!), q = g.clear(); CROWN.forEach((l, n) => { const m = clamp(cr * CROWN.length - n) * (l.length - 1); for (let j = 0; j < l.length - 1 && j < m; j++) { const a2 = l[j]!, b2 = l[j + 1]!, e = Math.min(1, m - j); if (!j) q.move(o[0] + a2[0] * 17, o[1] + 4 + a2[1] * 17, width * 0.8); q.line(o[0] + mix(a2[0], b2[0], e) * 17, o[1] + 4 + mix(a2[1], b2[1], e) * 17); } }); L.set('crown', q.data, q.n, true); L.draw('crown', { m: world, color: GOLD, thick: px(1), alpha: town, over: true }); }
      /* the house is a form: one letter per box, crosses, a line to sign on */
      const wr = clamp((t - 0.418) / 0.05), ti = clamp((t - 0.452) / 0.035); if (wr > 0 && w.x.siegen?.boxes) {
        const q = g.clear(), box = w.x.siegen.boxes, sz = 15; [...NAME].forEach((ch, n) => { const o = inWorld('siegen', box[n + 1]!), f = clamp(wr * (NAME.length + 1) - n), str = LETTER[ch]!, all = str.length; str.forEach((l, j) => { const m = clamp(f * all - j) * (l.length - 1); for (let i2 = 0; i2 < l.length - 1 && i2 < m; i2++) { const a2 = l[i2]!, b2 = l[i2 + 1]!, e = Math.min(1, m - i2), X = (v: number) => o[0] + (v - 0.5) * sz * 0.86, Y = (v: number) => o[1] + (v - 0.5) * sz; if (!i2) q.move(X(a2[0]), Y(a2[1]), 3); q.line(X(mix(a2[0], b2[0], e)), Y(mix(a2[1], b2[1], e))); } }); });
        [3, 4].forEach((n, j) => { const k2 = w.x.siegen!.cross![n]!.map((v) => inWorld('siegen', v)), f = clamp(ti * 2 - j); if (f > 0) { const a2 = k2[0]!, b2 = k2[1]!, c2 = k2[2]!, d2 = k2[3]!, f1 = clamp(f * 2), f2 = clamp(f * 2 - 1); q.move(a2[0], a2[1], 3.6).line(mix(a2[0], b2[0], f1), mix(a2[1], b2[1], f1)); if (f2) q.move(c2[0], c2[1], 3.6).line(mix(c2[0], d2[0], f2), mix(c2[1], d2[1], f2)); } });
        L.set('form', q.data, q.n, true); L.draw('form', { m: world, color: GOLD, thick: px(1), alpha: town, over: true });
      }
      /* 320 pictures of one ear: a needle walks along the mountains, the ruler below counts */
      const m1 = smooth(0.648, 0.668, t) * (1 - smooth(0.748, 0.765, t)); if (m1 > 0) {
        const q = s.thin.clear(), rx = (n: number) => M0 - 60 + (n / TONES) * 1300, f = clamp((t - 0.655) / 0.09), n = 1 + f * (TONES - 1), X = rx(n); for (let i2 = 1; i2 <= TONES; i2++) { const l = i2 % 10 ? 9 : 17; q.move(rx(i2), 664, 0.75).line(rx(i2), 664 + l); } L.set('rule', q.data, q.n, true); L.draw('rule', { m: world, color: INK, alpha: m1, over: true });
        let i2 = 0; const ri = w.x.munich!.ridge!; while (i2 < ri.length - 2 && ri[i2 + 1]![0] + M0 < X) i2++; const a2 = ri[i2]!, b2 = ri[i2 + 1]!, y = mix(a2[1], b2[1], clamp((X - M0 - a2[0]) / (b2[0] - a2[0]))) + AT.munich[1], o = at(X, y), e = at(X, 686), v = g.clear(); v.move(o[0], o[1], 1.6).line(e[0], e[1]).dot(o[0], o[1], 13).dot(o[0], o[1], 13); L.set('needle', v.data, v.n, true); L.draw('needle', { m: [1, 0, 0, 1, 0, 0], color: GOLD, alpha: m1, over: true });
        if (pic.current) { pic.current.style.opacity = m1.toFixed(2); pic.current.style.transform = `translate(${clamp(e[0], 76, W - 84).toFixed(1)}px,${Math.min(e[1] + 4, H - 36 - s.foot).toFixed(1)}px) translate(-50%,0)`; const v2 = `picture ${Math.round(n)} of ${TONES}`; if (pic.current.textContent !== v2) pic.current.textContent = v2; }
      } else if (pic.current) pic.current.style.opacity = '0';
      /* evening in Siegen: one window after the other lights up */
      const li = clamp((t - 0.795) / 0.075); if (li > 0 && w.x.siegen?.wins) { const q = g.clear(), all = (ph.current && w.x.siegen.winsP) || w.x.siegen.wins; all.forEach((v, n) => { const f = smooth(0, 1, li * 6 - ((n * 17) % 50) / 10); if (f <= 0) return; const o = inWorld('siegen', [v[0], v[1]]), wd = Math.min(v[2], v[3]) * 0.92, hh = (v[3] - wd) / 2; q.move(o[0], o[1] - hh - 0.1, wd * f).line(o[0], o[1] + hh + 0.1); }); L.set('lit', q.data, q.n, true); L.draw('lit', { m: world, color: GOLD, alpha: town, over: true }); }
    } else if (pic.current) pic.current.style.opacity = '0';
    /* the screen of the laptop is a window as large as this one: at the end of the way it is this one */
    const gh = ghost.current; if (gh) { const see = room > 0.02 && (!told.current.on || calm); gh.style.visibility = see ? 'visible' : 'hidden'; if (see) { const k2 = Z / (S * end.z), o = at(SCREEN[0], SCREEN[1]); gh.style.transform = `translate(${(o[0] - (k2 * W) / 2).toFixed(2)}px,${(o[1] - k2 * yc).toFixed(2)}px) scale(${k2.toFixed(5)})`; gh.style.opacity = room.toFixed(3); gh.style.height = `${Math.floor(yc + (sh * S * end.z) / 2 - 6)}px`; gh.style.setProperty('--k', k2.toFixed(3)); } }

    /* names stay words of the page, only their place moves */
    tags.current!.childNodes.forEach((el, i) => {
      const q = TAGS[i]; if (!q) return; const li = el as HTMLElement, off = q.on && q.on !== (ph.current ? 'p' : 'd'), a = off ? 0 : Math.min(smooth(q.in[0], q.in[0] + 0.012, t), 1 - smooth(q.in[1] - 0.012, q.in[1], t)); li.style.opacity = a.toFixed(2); if (a < 0.01) return; const [X, Y] = at(q.x, q.y), wide = li.offsetWidth, x = q.a === 'r' ? clamp(X + q.dx, wide + 20, W - 16) : clamp(X + q.dx, 18, W - wide - 16), y = Math.min(Y + q.dy, H - 40); li.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${q.a === 'r' ? '-100%' : '0'}, -0.66em)`;
      const l = s.thin.clear().move(X, Y, 1).line(q.v ? X : x + (q.a === 'r' ? 8 : -8), q.v ? y - 15 : y).dot(X, Y, 4.6); L.set('tag', l.data, l.n, true); L.draw('tag', { m: [1, 0, 0, 1, 0, 0], color: INK, alpha: 0.7 * a, over: true });
    });
  });

  const T: [ReactNode, ReactNode][] = [
    [<>First I learned how software is built.</>, <>I studied computer science in <b>Pune</b>. While I was still a student I began to work as a freelance UX designer. Later I led a design team, and I worked in support for CRM software.</>],
    [<><span ref={km} className="k-num me-km" aria-hidden="true">0</span><span className="k-hide">6,735</span> kilometres later</>, <>In 2023 I flew to Germany. In October I began a master’s in <b>Human-Computer Interaction</b>, the study of how people and software get along.</>],
    [<>In Siegen I was the user myself.</>, <>I had just moved, and had to find my way through German paperwork myself. Look at a house in <b>Siegen</b> long enough, and even that is a form.</>],
    [<>Then 320 pictures of one ear.</>, <><b>Munich</b>, 2024: six months as a UX intern at ZEISS. In my design one slider moves the picture and the mark on the chart together. I built six versions, and doctors were interviewed after each one. <Link className="k-link" href="/case/zeiss">See the ear viewer</Link></>],
    [<>Then back to Siegen.</>, <>{THESIS}</>],
    [<>Today: an empty screen.</>, <>I want to work as a UX designer in Germany: up to 20 hours a week now, full-time from June 2027. This is what could stand on it.</>],
  ];
  /* all six chapters can be read by a screen reader; whoever reaches a link in one with the keyboard gets its picture too */
  const show = (i: number) => { const e = sec.current!; window.scrollTo({ top: e.getBoundingClientRect().top + scrollY + (e.offsetHeight - innerHeight) * (warp(STILL[i]!, 1) / LONG), behavior: 'instant' }); };
  return (
    <section ref={sec} id="way" className="me-way">
      <div ref={(n) => { stage.current = n; see.current = n; }} className="me-stage">
        <div className="me-stage-c" role="img" aria-label="One long engraving with a golden line running through it: a palace gate, a rickshaw and rain in Pune, an aeroplane, the crowned church tower and half-timbered houses of Siegen, a valley bridge, the two towers of Munich in front of the Alps, and a table with an open, empty laptop."><canvas ref={canvas} /></div>
        <div ref={words} className="me-words">{T.map(([a, b], i) => <div key={i} data-on={i === step ? '' : undefined} onFocus={() => { if (i !== step) show(i); }}><h2 className="k-h">{a}</h2><p>{b}</p></div>)}</div>
        <div ref={ghost} className="me-ghost" data-full={full ? '' : undefined} aria-hidden="true" inert><div className="me-sec me-do"><Do on={full} ghost /></div></div>
        <ol ref={tags} className="me-tags" aria-hidden="true">{TAGS.map((q, i) => <li key={i} data-a={q.a}><b>{q.t}</b>{q.p && <span>{q.p}</span>}</li>)}</ol>
        <p ref={pic} className="me-pic k-num" aria-hidden="true" />
      </div>
    </section>
  );
}
