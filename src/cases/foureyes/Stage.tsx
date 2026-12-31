import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Src } from './sources';
import { Btn, calm as quiet, calmMotion, useLoop, useSticky, useVisible } from '../../ui/kit';
import { Lines, Loose, type M } from '../../ui/lines';
import { mouse, toward } from './Eyes';
import { clamp, drawFace, face, Gaze, GOLD, INK, line, mix, ONE, penFor, Posed, put, run, SECOND, sheet, smooth, type P, type Sheet } from './pen';
import type { Face } from './pose';
import { FIELD, useSign, write } from './sign';
import { LAID, laid, slipOf } from './slip';
import { AGENT, between, camera, cord, DIAL, DIFFER, lifted, SLIP, splitCard, splitInvoice, splitPhone, TALL, under, WIDE, type World } from './world';

/* The signature. An invoice draws itself, the visitor signs, and the camera
   dives into the line they signed on: it is small print. The same golden line
   then runs to the changed bank account, to the old number in the file and to
   the telephone. At the end everything together is a banknote, and the number
   on it is the number of eyes that really looked. */
const STEP = [0, 0.088, 0.238, 0.328, 0.472, 0.585, 0.69, 0.8, 0.91];
const EDGE: (string | string[])[] = ['sheet', 'head', 'rows', ['bank', 'word']], PAPER: (string | string[])[] = ['clip', 'slip', AGENT, 'news', 'sign'], NET = ['outer', 'net', 'inner'];
type Kit = Record<'a' | 'b' | 'invoice' | 'card' | 'phone' | 'rosette' | 'note' | 'micro', Sheet> & { fa: Face; fb: Face };
interface Tag { t: string; from: number; to: number; at: (w: World) => P; mid?: boolean }
const TAGS: Tag[] = [
  { t: 'eyes on paper', from: 0.522, to: 0.625, at: (w) => [w.right[1] + 114, w.right[2] - 15], mid: true },
  { t: 'eyes that really looked', from: 0.652, to: 0.685, at: (w) => [w.right[1] + 114, w.right[2] - 15], mid: true },
  { t: 'came by mail', from: 0.712, to: 0.786, at: (w) => (w.tall ? [955, 421] : [937, 420.6]), mid: true },
  { t: 'asks the supplier', from: 0.938, to: 2, at: (w) => (w.tall ? [w.a[2][1] + 324, w.a[2][2] + 262] : [236, 266]), mid: true },
  { t: 'reads the page', from: 0.938, to: 2, at: (w) => (w.tall ? [1200, 284] : [1160, 266]), mid: true },
];
/** a frame like the one of the note, for the tall window */
const frameOf = (x0: number, y0: number, x1: number, y1: number) => {
  const l = new Loose(), R = 26, way: [number, number, number, number][] = []; for (const [cx, cy, a] of [[x1 - R, y0 + R, -90], [x1 - R, y1 - R, 0], [x0 + R, y1 - R, 90], [x0 + R, y0 + R, 180]] as const) for (let i = 0; i <= 10; i++) { const t = ((a + i * 9) * Math.PI) / 180; way.push([cx + R * Math.cos(t), cy + R * Math.sin(t), Math.cos(t), Math.sin(t)]); } way.push(way[0]!);
  const dense: typeof way = []; for (let i = 1; i < way.length; i++) { const a = way[i - 1]!, b = way[i]!, n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2)); for (let k = 0; k < n; k++) dense.push(a.map((v, j) => mix(v, b[j]!, k / n)) as (typeof way)[0]); } dense.push(dense[0]!);
  for (const [o, w] of [[0, 1.15], [16, 0.75], [19, 0.5]] as const) dense.forEach((p, i) => { const X = p[0] - p[2] * o, Y = p[1] - p[3] * o; if (i) l.line(X, Y); else l.move(X, Y, w); });
  const waves = Math.round(dense.length / 7); for (let k = 0; k < 5; k++) dense.forEach((p, i) => { const o = 8 + 5.4 * Math.sin((i / (dense.length - 1)) * 2 * Math.PI * waves + (k * 2 * Math.PI) / 5), X = p[0] - p[2] * o, Y = p[1] - p[3] * o; if (i) l.line(X, Y); else l.move(X, Y, 0.5); });
  return l;
};

/** what lies around the print under the glass: the fine waves of security paper. They part for the golden line and swell like engraved lines do */
const waves = (tall: boolean) => {
  const l = new Loose(), far = tall ? 58 : 34; for (const side of [-1, 1]) for (let j = 0; j < far; j++) { const y0 = 0.62 + j * 0.155 + j * j * 0.0024, amp = 0.05 + Math.min(0.42, j * 0.02); let X = 0, Y = 0; for (let i = 0; i <= 250; i++) { const x = 943 + i * 0.2, y = 505.9 + side * (y0 + amp * (1 + Math.sin(x * 0.62 + j * 0.16 * side)) * Math.sin(x * 0.27 + j * 0.05 + side) ** 2); if (i) l.move(X, Y, 0.55 + 0.75 * (0.5 + 0.5 * Math.sin(x * 0.8 - j * 0.3 * side)) ** 2).line(x, y); X = x; Y = y; } }
  return l;
};

export function Stage() {
  const cv = useRef<HTMLCanvasElement>(null), stage = useRef<HTMLDivElement | null>(null), tags = useRef<HTMLOListElement>(null), pad = useRef<HTMLDivElement>(null), gl = useRef<Lines | null>(null), [step, setStep] = useState(0), [ask, setAsk] = useState(false), [see, on] = useVisible<HTMLDivElement>(0.02);
  const st = useRef({ t: 0, want: 0, into: 0, wantInto: 0, W: 0, H: 0, S: 1, my: 0, w: WIDE, kit: null as Kit | null, key: '', v: 0, pulse: 0, dial: 0, swing: 0, ga: new Gaze(24, 20), gb: new Gaze(-10, 24), pa: new Posed(), pb: new Posed(), ink: new Loose(), met: false, ringed: false });
  const sign = useSign(() => { st.current.v++; }), signed = !!sign.signed;
  const sec = useSticky<HTMLElement>((t, into) => { const s = st.current; s.want = t; s.wantInto = into; let k = 0; STEP.forEach((v, i) => { if (t >= v) k = i; }); setStep(k); setAsk(t > 0.146 && t < 0.23); });
  /** whoever comes with the keyboard sees what the focus is on */
  const show = (t: number) => { const e = sec.current!, h = e.offsetHeight - innerHeight, now = -e.getBoundingClientRect().top / h; if (Math.abs(now - t) > 0.03) window.scrollTo({ top: e.getBoundingClientRect().top + scrollY + h * t, behavior: 'instant' }); };

  useEffect(() => {
    const L = (gl.current = Lines.on(cv.current!)); let go = true; if (!L) return;
    const io = new IntersectionObserver(([e]) => { if (!e!.isIntersecting) return; io.disconnect(); void (async () => {
      const invoice = await sheet('invoice', splitInvoice), first = { invoice } as unknown as Kit; if (!go) return; put(L, invoice, null, ONE, { a: 0.01 }); st.current.kit = first;
      const micro = await sheet('micro'), rest = await Promise.all([sheet('eyes-b-far'), sheet('eyes-a-far'), sheet('rosette'), sheet('card', splitCard), sheet('phone', splitPhone), sheet('note'), face('a-far'), face('b-far')]); if (!go) return;
      const [b, a, rosette, card, phone, note, fa, fb] = rest; for (const s of [micro, b, a, rosette, card, phone, note]) { await quiet(); if (!go) return; put(L, s, null, [1, 0, 0, 1, -9999, 0], { a: 0.01 }); }
      st.current.kit = { invoice, micro, b, a, rosette, card, phone, note, fa, fb }; st.current.key = '';
    })().catch(() => {}); }, { rootMargin: '100% 0px' }); io.observe(stage.current!);
    return () => { go = false; io.disconnect(); L.end(); };
  }, []);

  useLoop(on, (_, dt) => {
    const s = st.current, L = gl.current, K = s.kit, el = stage.current!; if (!L || !K) return; const calm = calmMotion(), W = el.clientWidth, H = el.clientHeight;
    if (W !== s.W || H !== s.H) { s.W = W; s.H = H; L.size(W, H, Math.min(2, devicePixelRatio || 1)); s.w = W < 720 && H > W ? TALL : WIDE; const top = s.w.tall ? 262 : Math.min(236, H * 0.3); s.my = top + (H - top) / 2; s.S = s.w.tall ? Math.min(W / 390, (H - top) / 582) : Math.min((H - top) / 574, W / 1440); s.key = ''; }
    const k = calm ? 1 : 1 - Math.exp(-dt * 8.5); s.t += (s.want - s.t) * k; s.into += (s.wantInto - s.into) * k; if (Math.abs(s.want - s.t) < 2e-5) s.t = s.want; if (Math.abs(s.wantInto - s.into) < 1e-3) s.into = s.wantInto;
    const { t, w, S, my } = s, mx = W / 2, cam = camera(w, t), [cx, cy, z] = cam, Z = S * z, whole = K.a !== undefined;
    /* the hand of the button writes for 1.1 seconds; the sign line glows once; the number is dialled */
    if (sign.sample.current < 1) { sign.sample.current = calm ? 1 : Math.min(1, sign.sample.current + dt / 1.1); s.v++; }
    s.pulse = t > 0.156 && t < 0.225 && !sign.now.current.length ? s.pulse + dt : 0; const glow = s.pulse > 0 && s.pulse < 1.1 ? Math.sin((s.pulse / 1.1) * Math.PI) : 0;
    s.dial = t > 0.866 && t < 0.93 ? s.dial + dt : t >= 0.93 ? 99 : 0; const at = calm ? -1 : Math.floor(s.dial / 0.17), down = at >= 0 && at < DIAL.length && s.dial % 0.17 < 0.095 ? DIAL[at]! : '';
    const lift = smooth(0.838, 0.872, t); s.swing = calm ? 0 : lift > 0 && t < 0.93 ? Math.sin(performance.now() / 620) * 5 * lift : s.swing * 0.9;

    /* where everybody looks */
    let news = false; const eyesB = whole && t > 0.462, back = smooth(0.888, 0.925, t), slide = smooth(0.582, 0.632, t), up = t > 0.952;
    if (eyesB) {
      const box = (p: readonly number[]) => ({ left: mx + (p[1]! - cx) * Z, top: my + (p[2]! - cy) * Z, width: 1200 * p[0]! * Z, height: 508 * p[0]! * Z }), look = (p: readonly number[]): P => { if (calm || performance.now() - mouse.at > 5000) return [0, 2]; const v = toward(box(p), 13, 9); return [v[0], v[1] + 2]; };
      const A = up ? look(w.a[2]) : back > 0.4 ? w.lookA[2] : ([mix(w.lookA[0][0], w.lookA[1][0], slide), mix(w.lookA[0][1], w.lookA[1][1], slide)] as P), B = up ? look(w.b) : w.lookB, live = up && !calm && performance.now() - mouse.at < 5000 && s.ga.look[1] < 14;
      /* one blink, together: from here on they are one pair */
      if (t > 0.636 && t < 0.68) { if (!s.met) { s.met = true; s.ga.blink(); s.gb.blink(); } } else if (t < 0.6 || t > 0.7) s.met = false;
      s.ga.step(dt, A[0], A[1], live ? 'follow' : slide > 0 && slide < 1 ? 'be' : 'jump', calm, t < 0.56 || t > 0.93); s.gb.step(dt, B[0], B[1], live ? 'follow' : 'jump', calm, t < 0.56 || t > 0.7);
      news = s.pa.set(K.fa, s.ga.look, s.ga.shut); news = s.pb.set(K.fb, s.gb.look, s.gb.shut) || news;
    }
    const key = `${t.toFixed(5)}:${s.into.toFixed(3)}:${s.v}:${glow.toFixed(2)}:${down}:${s.swing.toFixed(1)}`; if (key === s.key && !news) return; const same = key === s.key; s.key = key; if (!same || news) L.clear();

    const place = (p: typeof w.b) => under(p, cam, S, mx, my), wm: M = [Z, 0, 0, Z, mx - cx * Z, my - cy * Z], deep = smooth(Math.log(11), Math.log(32), Math.log(z)), I = place(w.invoice), near = 1 - deep, far = smooth(2.4, 1.3, z), dark = mix(1, 1.5, far), least = mix(0.42, 0.75, far), alone = w.tall && t < 0.28;
    /* the banknote around everything */
    const nb = smooth(0.905, 0.962, t); if (whole && nb > 0) { if (w.tall) { if (!L.has('frame')) { const f = frameOf(726, -462, 1366, 546); L.set('frame', f.data, f.n); } L.draw('frame', { m: wm, color: SECOND, alpha: 0.8 * nb, thick: 1.2 }); } else { put(L, K.note, 'under', wm, { u: nb, a: 0.72, color: SECOND }); put(L, K.note, 'frame', wm, { u: nb, a: 0.8, color: SECOND }); } }
    /* 1, 2: the invoice and the slip */
    const open = w.tall ? 1 - smooth(0.684, 0.7, t) * (1 - smooth(0.9, 0.93, t)) : 1, p1 = clamp(0.55 * s.into ** 2 + 0.45 * line(0, 0.056, t)), pale = near, lone = alone ? 1 - smooth(0.062, 0.09, t) : 1;
    if (near > 0.004) {
      EDGE.forEach((n, i) => put(L, K.invoice, n, I, { u: line([0, 0.14, 0.42, 0.78][i]!, [0.3, 0.46, 0.8, 0.9][i]!, p1), a: near * lone * (i === 3 ? 1 : open), thick: penFor(I[0]) * dark, least }));
      const thick = penFor(I[0]) * dark, gone = smooth(0.392, 0.408, t); for (let i = 0; i < 22; i++) { const hit = DIFFER.indexOf(i), f = hit < 0 ? 0 : smooth(0, 0.004, t - 0.722 - hit * 0.0024) * smooth(0.83, 0.8, t); put(L, K.invoice, `d${i}`, I, { u: line(0.86 + i * 0.005, 0.89 + i * 0.005, p1), a: near * lone, least, thick: thick * Math.max(mix(1, 1.55, gone * smooth(0.52, 0.47, t)), mix(1, 1.9, f)) }); }
      const p2 = line(0.062, 0.108, t), ticks = line(0.1, 0.13, t);
      if (alone) {
        /* on the phone the slip is alone, and its lines stand one below the other */
        if (p2 > 0) { if (!L.has('slip')) { const f = slipOf(); L.set('slip', f.data, f.n); } const k = SLIP.k * Z, ox = mx + (SLIP.x - cx) * Z, oy = my + (SLIP.y - cy) * Z; L.draw('slip', { m: [k, 0, 0, k, ox, oy], color: INK, alpha: near * smooth(0, 0.35, p2), thick: 1 / k }); LAID.forEach((p, i) => { const n = p[0]; put(L, K.invoice, n, laid(p, k, ox, oy), { u: n === 'ticks' ? ticks : line(0.1 + i * 0.08, 0.42 + i * 0.08, p2), a: near, thick: n === 'ticks' ? 1.7 : 1.15 }); }); }
      } else {
        PAPER.forEach((n, i) => put(L, K.invoice, n, I, { u: line([0, 0.12, 0.4, 0.94, 0.9][i]!, [0.3, 0.6, 0.92, 1, 1][i]!, p2), a: i === 2 ? pale : near, thick, least })); put(L, K.invoice, 'ticks', I, { u: ticks, a: near, thick: thick * 1.5 });
      }
    }
    /* the name the visitor wrote. Under the glass it slides in front of the lens: a few huge golden curves behind the print */
    const name = () => {
      const q = sign.now.current; if (!q.length || t <= 0.1) return; const l = write(s.ink.clear(), q, mix(mix(3.1, 1.7, far), 9, deep) / I[0], sign.sample.current); if (!l.n) return; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; if (deep > 0) for (const p of q) for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]!); x1 = Math.max(x1, p[i]!); y0 = Math.min(y0, p[i + 1]!); y1 = Math.max(y1, p[i + 1]!); }
      const go: P = deep > 0 ? [(544 - (x0 + x1) / 2) * deep * I[0], (936 - (y0 + y1) / 2) * deep * I[0]] : [0, 0]; L.set('name', l.data, l.n, true); L.draw('name', { m: [I[0], 0, 0, I[3], I[4] + go[0], I[5] + go[1]], color: GOLD, over: true });
    };
    const small = smooth(Math.log(9), Math.log(20), Math.log(z)); if (small > 0) name();
    /* 3: the line is print */
    if (whole && small > 0) { const m = under([0.026, 930.5, 505.4], cam, S, mx, my); put(L, K.micro, 'words', m, { a: small, over: true, thick: Math.max(1.15, 0.046 * z) / (1.15 * m[0]) });
      const paper = w.tall ? 'papert' : 'paper'; if (!L.has(paper)) { const f = waves(w.tall); L.set(paper, f.data, f.n); } L.draw(paper, { m: wm, color: SECOND, alpha: 0.85 * (w.tall ? smooth(Math.log(17), Math.log(30), Math.log(z)) : smooth(Math.log(46), Math.log(74), Math.log(z))), thick: 1.6 / Z }); for (const o of [-0.38, 0.38]) run(L, `edge${o}`, [[930.5, 505.9 + o], [1005.9, 505.9 + o]], 2.6 / Z, { m: wm, color: GOLD, over: true, alpha: deep }); }

    /* 5, 6, 9: two people */
    const pb = line(0.468, 0.512, t), pa = line(0.494, 0.54, t), thickF = 1.35 * Math.max(1, (0.54 * Z) ** -0.2);
    if (eyesB) {
      const hide = w.tall ? 1 - smooth(0.684, 0.702, t) * (1 - smooth(0.893, 0.918, t)) : 1; drawFace(L, 'fb', K.b, s.pb, place(w.b), { p: pb, a: hide, thick: thickF });
      const one = 1 - smooth(0.618, 0.642, t), pos = back > 0 ? between(w.a[1], w.a[2], back) : between(w.a[0], w.a[1], slide), al = back > 0 ? smooth(0.05, 0.5, back) : one; if (pa > 0) drawFace(L, 'fa', K.a, s.pa, place(pos), { p: pa, a: al, thick: thickF });
      /* what they look at: the same number */
      const see = smooth(0.533, 0.558, t) * (1 - smooth(0.576, 0.592, t)); if (see > 0) { const l = s.ink.clear(), goal: P = [911.8, 430.5], start = w.tall ? 268 : 0; for (const [f, dx] of [[w.a[0], w.lookA[0][0]], [w.b, w.lookB[0]]] as const) for (const q of [-1, 1]) { const ex = f[1] + f[0] * (600 + q * 254.2 + 84.5 * Math.sin((dx * Math.PI) / 180)), ey = f[2] + f[0] * 298, long = Math.hypot(goal[0] - ex, goal[1] - ey), ux = (goal[0] - ex) / long, uy = (goal[1] - ey) / long, from = Math.max(118, start ? (start - ey) / uy : 0), to = mix(from, long - 8, smooth(0.533, 0.556, t)); for (let d = from; d < to; d += 9) l.move(ex + ux * d, ey + uy * d, 1.1 / Z).line(ex + ux * Math.min(to, d + 5), ey + uy * Math.min(to, d + 5)); } if (l.n) { L.set('see', l.data, l.n, true); L.draw('see', { m: wm, color: INK, alpha: 0.62 * see }); } }
      /* the value of the note */
      const seal = (p: typeof w.b, u: number, four: number, two: number, a = 1) => { if (u <= 0) return; const m = place(p); put(L, K.rosette, NET, m, { u, a, color: SECOND, thick: 1.5 }); put(L, K.rosette, 'collar', m, { u: line(0.5, 1, u), a, thick: 1.7, least: 0.8 }); put(L, K.rosette, 'four', m, { u: four, a: a * (two > 0 ? 1 - two : 1), thick: 1.7 }); if (two > 0) put(L, K.rosette, 'two', m, { u: two, a: a * (1 - back), thick: 1.7 }); };
      const right = line(0.5, 0.532, t), hideR = w.tall ? hide : 1; if (back > 0) { seal(w.right, 1, smooth(0.5, 1, back), 1 - smooth(0, 0.5, back), hideR); seal(w.left, line(0.89, 0.93, t), line(0.915, 0.945, t), 0); } else seal(w.right, right, line(0.522, 0.545, t), smooth(0.632, 0.66, t), hideR);
    }
    /* 7: the card from the file */
    const cardA = w.tall ? 1 - smooth(0.893, 0.912, t) : 1; if (whole && t > 0.68 && cardA > 0) {
      const m = place(w.card), u = line(0.682, 0.714, t), th = penFor(m[0]); put(L, K.card, 'card', m, { u: line(0, 0.5, u), a: cardA, thick: th * dark, least }); put(L, K.card, ['name', 'phone', 'old', 'note'], m, { u: line(0.3, 1, u), a: cardA, thick: th * dark, least });
      for (let i = 0; i < 22; i++) { const hit = DIFFER.indexOf(i), f = hit < 0 ? 0 : smooth(0, 0.004, t - 0.7212 - hit * 0.0024) * smooth(0.83, 0.8, t); put(L, K.card, `d${i}`, m, { u: line(0.6 + i * 0.012, 0.7 + i * 0.012, u), a: cardA, least, thick: th * dark * mix(1, 1.9, f) }); }
    }
    /* 8: the telephone */
    if (whole && t > 0.784) {
      const m = place(w.phone), u = line(0.786, 0.832, t), th = penFor(m[0]); put(L, K.phone, ['body', 'keys'], m, { u: line(0, 0.85, u) }); put(L, K.phone, 'under', m, { a: smooth(0.6, 0.85, lift) });
      for (const c of '123456789*0#') put(L, K.phone, `k${c}`, c === down ? [m[0], 0, 0, m[0], m[4] + m[0] * 0.8, m[5] + m[0] * 3] : m, { u: line(0.4, 0.9, u), thick: th * (c === down ? 1.5 : 1) }); put(L, K.phone, 'handset', lifted(m, lift), { u: line(0.35, 1, u) });
    }

    /* the golden line, one stroke from the signature to the receiver */
    const gold = (id: string, q: readonly P[], px: number, m = wm) => run(L, id, q, px / Math.hypot(m[0], m[1]), { m, color: GOLD, over: true }), [w0, w1, w2, w3, w4, w5] = w.ways as [typeof w.ways[0], typeof w.ways[0], typeof w.ways[0], typeof w.ways[0], typeof w.ways[0], typeof w.ways[0]], px = mix(2.8, 2.6, far);
    if (small < 1) run(L, 'g0', w0.piece(0, line(0.126, 0.146, t)), (px + glow * 3) / Z, { m: wm, color: GOLD, over: true, alpha: 1 - small });
    const r1 = line(0.348, 0.384, t), r2 = line(0.384, 0.408, t), r3 = line(0.692, 0.71, t), r4 = line(0.71, 0.738, t) * (w.tall ? 1 - smooth(0.886, 0.905, t) : 1), r5 = line(w.tall ? 0.79 : 0.798, 0.834, t);
    gold('g1', w1.piece(0, r1), px); gold('g2', w2.piece(0, r2), px); if (w.tall && r4 <= 0 && t > 0.88) gold('g3', w3.piece(0, 0.72), px); else gold('g3', w3.piece(0, r3), px); gold('g4', w4.piece(0, r4), px); gold('g5', w5.piece(0, r5), px);
    if (whole && t > 0.8) { const m = place(w.phone), c = cord(lift, s.swing), n = Math.floor(c.length * line(0.83, 0.862, t)); if (n > 1) gold('cord', c.slice(0, n), Math.max(1.5, Math.min(2.6, 2.4 * z / 2.2)), m); }
    if (small <= 0) name();

    /* words of the page beside the drawing, and the field for the pen */
    tags.current!.childNodes.forEach((n, i) => { const q = TAGS[i]!, a = smooth(q.from, q.from + 0.012, t) * (1 - smooth(q.to - 0.012, q.to, t)), li = n as HTMLElement; li.style.opacity = a.toFixed(2); if (a < 0.01) return; const [x, y] = q.at(w); const X = mx + (x - cx) * Z, half = q.mid ? li.offsetWidth / 2 + 8 : -1e4; li.style.transform = `translate(${Math.max(half, Math.min(W - half, X)).toFixed(1)}px,${(my + (y - cy) * Z).toFixed(1)}px) translate(${q.mid ? '-50%' : '0'},${i === 2 ? '-72%' : '-50%'})`; });
    const f = pad.current!; if (t > 0.09 && t < 0.25) { f.style.width = `${FIELD.w * I[0]}px`; f.style.height = `${FIELD.h * I[0]}px`; f.style.transform = `translate(${(I[4] + FIELD.x * I[0]).toFixed(1)}px,${(I[5] + FIELD.y * I[0]).toFixed(1)}px)`; }
  });

  const T: [ReactNode, ReactNode][] = [
    [<>An AI prepared this payment.</>, <>The invoice agent read the bill, compared it with the order and filled in a slip. Now a person has to say yes.</>],
    [signed ? <>Three ticks. Signed.</> : <>Three ticks. Please sign.</>, <>The supplier is known, the amount is right, nothing was paid twice.</>],
    [signed ? <>Look closely at the line you signed on.</> : <>Look closely at the line you should sign on.</>, <>It isn’t a line. It is very small print.</>],
    [signed ? <>You just signed for a thief.</> : <>You would have signed for a thief.</>, <><Src of="police">German police</Src> describe this trick: a real invoice, only the bank account is changed. Not your fault: the old number isn’t on this page.</>],
    [<>The rule: a second person looks too.</>, <>It is called the <b>four-eyes principle</b>. She gets the same page with the same three ticks.</>],
    [<>Two people, one page: one pair of eyes.</>, <>She sees what he saw. The second signature adds a name, but nothing new to look at.</>],
    [<>A computer spots a new number at once.</>, <>It compares two accounts and never gets tired. Whether the new one really belongs to the supplier, this page can’t tell you.</>],
    [<>The right button was not Approve.</>, <>It was: call the supplier on the number we have had since 2019.</>],
    [<>Now four eyes have looked.</>, <>One person read the page. The other one asked the supplier.</>],
  ];
  return (
    <section ref={sec} id="sign" data-part="The signature" className="fe-sign">
      <div ref={(n) => { stage.current = n; see.current = n; }} className="fe-stage" data-note={step === 8 ? '' : undefined} data-step={step}>
        {/* first in the order of the keyboard: signing comes before the link in the fourth sentence */}
        <div className="fe-bar" data-on={ask ? '' : undefined} onFocus={() => show(0.19)}>
          <p aria-live="polite">{signed ? <><b>{sign.signed!.by === 'hand' ? 'Signed by you.' : 'Signed for you.'}</b> It stays in this window. Nothing is sent.</> : <><b>Sign on the golden line.</b> It stays in this window. Nothing is sent.</>}</p>
          {signed ? <Btn size="s" quiet onClick={sign.undo}>Take my signature back</Btn> : <Btn size="s" onClick={sign.byButton}>Sign for me</Btn>}
        </div>
        <div className="fe-words">{T.map(([h, q], i) => <div key={i} data-on={i === step ? '' : undefined} onFocus={() => show(((STEP[i]! + (STEP[i + 1] ?? 1)) / 2))}><h2 className="k-h c-h">{h}</h2><p>{q}</p></div>)}</div>
        <div className="fe-canvas" role="img" aria-label="An engraved invoice with an approval slip. Three ticks, and below them, without a tick: bank details updated. The line you sign on is small print: this bank account is new, nobody has called, the old number is not on this page. It runs on and underlines the changed bank account. Two pairs of eyes look at the same number and become one: the seal changes from 4 to 2. Then a telephone, both pairs look at different things, and the seal says 4."><canvas ref={cv} /></div>
        <ol ref={tags} className="fe-tags" aria-hidden="true">{TAGS.map((q, i) => <li key={i}>{q.t}</li>)}</ol>
        <div ref={pad} className="fe-pad" data-on={ask ? '' : undefined} aria-hidden="true" {...sign.on} />
      </div>
    </section>
  );
}
