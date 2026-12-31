import { useEffect, useState, type CSSProperties } from 'react';
import { BASE, desk, minis, near, river, warm } from './acts';
import * as A from './pen.js';
import { useStage, Words, type Act, type How, type Pose } from './stage';
import { STORY } from './story';
import { dayAt, Mark, markOf, onDesk, PD, showMark, showTool, VIEW } from './Top';

/* THE FOUR TOOLS. Each of them is told in the same order: what it does, the crane that comes, why the piece was not
   there. The tool looks like what it was: a sketch, a grey wireframe, half finished, finished. Its golden line with
   the crane leaves the tool and becomes the golden square in the row of days; the days go by until the piece is
   there. From that square the camera goes to the desk where the piece lay, and that desk becomes a row of the next
   tool. After three of them the visitor decides, and the last tool adds the week that always got lost.
   On the phone the tools show four rows 40 high and the other five as thin bars, the days are a small calendar of
   five weeks, the crane reaches in over the right edge and the desks are cut off by the edges. */
const LIST = STORY.slice(4, 16), clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** the measures of tool n. On the phone the last one shows all nine rows, like the first window */
const geo = (phone: boolean, n: number) => (!phone ? A.TOOL : n === 4 ? A.TOOL9 : A.TOOL4);
const SQ = (said: number, ph: boolean): Pose => { const [x, y] = dayAt(said, ph); return { mka: 1, mkx: x, mky: y, mkw: ph ? 40 : 33, mkh: ph ? 26 : 30, mkr: 2, mks: 0, mkk: ph ? 0.72 : 0.8 }; };
const LINE = (d: number, ph: boolean, n: number): Pose => markOf(geo(ph, n), d);
const OFF: Pose = { ...BASE, tl: 1, tA: 0, fr: 1, r0: 1, rows: 9, sw: 0, ...markOf(A.TOOL), mka: 0, wa: 0, was: 15, gb: 0, tk: 0, fd: 15, sa: 0, sd: 14, cm: 19, day: 14, pc: 0, br: 0, qa: 0, tw: 0, dy: 900, ky: -180 };
/* the phone, in px of a window of 390 x 844: the crane reaches in with a low jib, so that the calendar has room below the bridge */
const LOW = { jib: -14, rope: 0.155, cx: 32.5 }, cam = (k: number, deck: number, top: number): Pose => ({ rk: k, rx: 195 - 720 * k, ry: deck - A.DECK * k, clip: 1, c0: 234, c1: 606, wd: 1, p0: top, p1: 770, pa: 1 });
const POFF: Pose = { ...PD, dy: PD.dy + 1000, ...onDesk(650, 586.5, 1.25), ...cam(1.4, 480, 270), clip: 0, jib: LOW.jib, rope: LOW.rope, ...markOf(A.TOOL4), mka: 0, m1x: 64, m1y: 365, m1k: 0.48 / 1.93, m2x: 66, m2y: 441, m2k: 0.45 };
const TOOLBOX = (n: number): Pose => (n === 4 ? { p0: 276, p1: 770, pa: 1 } : { p0: 292, p1: 707, pa: 0.5 });
/** a tool after it has done its thing: which one, where its line stands and where it stood before */
const DO = (ph: boolean, tl: number, line: number, was: number, more: Pose = {}): Pose => ({ tl, tA: 1, sw: 1, ...LINE(line, ph, tl), was, wa: 1, mo: 1, ...(ph ? TOOLBOX(tl) : null), ...more });
/** the crane has come: the row of days with the day that was said and the day the piece came */
const WRONG = (ph: boolean, said: number, came: number, man: number, view: Pose = {}): Pose => { const [x, y] = dayAt(came, ph); return { ra: 1, cx: ph ? LOW.cx : 0, man, mp: 1, ...view, ...SQ(said, ph), sa: 1, sd: said, cm: came, day: Math.max(said, came), pc: 1, br: 1, px: x - 10.6, py: y - 5, pk: 0.19, was: said }; };
/** the desk where it lay. `next` = the tool that comes after it, already waiting unseen */
const WHY = (ph: boolean, said: number, came: number, next: number, line: number, more: Pose): Pose => ({ cx: ph ? LOW.cx : 0, mp: 1, da: 1, dy: ph ? PD.dy : 0, pp: 1, sd: said, cm: came, day: came, tl: next, ...LINE(line, ph, next), mka: 0, mks: 0, fr: 0, r0: 0, rows: 1, was: line, ...(ph ? { p0: 262, p1: 770, pa: 1 } : null), ...more, ry: (more.ry ?? 0) - (ph ? 1000 : 900) });
const all = (ph: boolean): Pose[] => {
  /* how near the camera stands in each of the three failures, and what the weather is */
  const v = ph ? [cam(1.4, 480, 270), { ...cam(1.55, 480, 250), rain: 1, mx: 800 }, { ...cam(1.65, 474, 230), snow: 1, mx: 800 }, { ...cam(1.4, 480, 240), sunx: 720 + (62 - 195) / 1.4, suny: A.DECK + (306 - 480) / 1.4, sunk: 0.7 }] : [{}, { ...near(1.45), clip: 1, rain: 1 }, { ...near(2.3), clip: 1, snow: 1 }, {}], /* the same camera once the crane is left behind: the desk has its own height */ u = v.map(({ p0: _0, p1: _1, pa: _a, ...c }: Pose) => ({ ...c, clip: 0 }));
  return [
    DO(ph, 1, 14, 15, { gb: 1 }), WRONG(ph, 14, 19, 1, v[0]), WHY(ph, 14, 19, 2, 15, { ...u[0], man: 1, she: 1, qa: 1 }),
    DO(ph, 2, 10, 15, { tk: 3, she: 1 }), WRONG(ph, 10, 17, 2, v[1]), WHY(ph, 10, 17, 3, 10, { ...u[1], man: 2, car: 1, tel: 1, mb: 5, ...(ph ? { dk: 1, dx: -525, dy: 10, px: 24, py: 592.6, pk: 1.3, kx: 622, ky: 582.6, kk: 1, tlx: 837, tly: 682, tlk: 1, p0: 356, p1: 730, pa: 0.5 } : { px: 521.6, py: 574.8, pk: 1.4, kx: 600, ky: 574.8, kk: 1.2 }) }),
    DO(ph, 3, 15, 10, { car: 1, mb: 5 }), WRONG(ph, 15, 20, 3, v[2]), WHY(ph, 15, 20, 4, 15, { ...u[2], man: 3, dv: 1, ch: 1, ...(ph ? { dk: 1, dx: -345, dy: -36, chx: 467, px: 225, py: 448.8, pk: 1.4, p0: 296, p1: 756 } : { px: 847, py: 484.8, pk: 1.4 }) }),
    { da: 1, tb: 0, ch: 1, m1: 1, m2: 1, tw: 3, tl: 4, ...LINE(15, ph, 4), mka: 0, was: 15, ...(ph ? { dk: 1, dx: -345, dy: -36, chx: 409, chy: 593, chk: 0.225, p0: 274, p1: 724, pa: 0.5 } : { dy: 0, chx: 372, chy: 700, chk: 0.25 }) },
    DO(ph, 4, 23, 15, { fd: 23, mo: 0, ...(ph ? { jib: -6, rope: 0.12 } : { rope: 0.3 }) }),
    { ...WRONG(ph, 23, 20, 4, v[3]), load: 1, gold: 1700, sun: 1, day: 23 },
  ];
};
const POSES = all(false), PHONE = all(true);
/** the numbers of moment i of this part, for the part that takes over its last picture */
export const poseOf = (i: number, phone: boolean): Pose => (phone ? { ...OFF, ...POFF, ...PHONE[i] } : { ...OFF, ...POSES[i] });
const leave: How = { tA: [0, 300], wa: [0, 200], gb: [0, 200], tk: [0, 200], fd: [0, 200], mkx: [150, 900], mky: [150, 900], mkw: [150, 900], mkh: [150, 900], mkr: [150, 900], mks: [150, 650], mkk: [150, 900], sa: [700, 400], ra: [1000, 500], cx: [1500, 1000, 'o'] };
const wrong = (n: number): How => ({ ...leave, mp: [2500, 350, 'l'], day: [3000, n * 220, 'l'], pc: [3000 + n * 220, 200], br: [3250 + n * 220, 350, 'l'] });
const down: How = { sa: [0, 300], mka: [0, 300], pc: [0, 1], br: [0, 200], pp: [0, 1], clip: [300, 1], px: [300, 1300], py: [300, 1300], pk: [300, 1300], ry: [300, 1300], dy: [300, 1300], da: [300, 1], ra: [1600, 1] };
const row: How = { mo: [0, 700], da: [700, 1], qa: [0, 150], tA: [300, 1], r0: [450, 250], fr: [550, 300], rows: [650, 450, 'l'], mka: [900, 200], mks: [900, 300] };
const HOWS: How[] = [
  { gb: [500, 500, 'l'], sw: [1000, 1100], mkx: [2300, 600], wa: [2300, 300] }, wrong(5), { ...down, she: [1700, 800, 'l'], qa: [2500, 300] },
  { ...row, tk: [1500, 900, 'l'], sw: [1500, 900], mkx: [2600, 700], wa: [2600, 300] }, wrong(7), { ...down, car: [1700, 1], ky: [1700, 800, 'o'], tel: [2500, 500, 'l'], _: [3000, 1100] },
  { ...row, sw: [1500, 800], mkx: [2500, 700], wa: [2500, 300] }, wrong(5), { ...down, ch: [1700, 900, 'l'] },
  { tb: [0, 300], pp: [0, 300], chx: [200, 900], chy: [200, 900], chk: [200, 900], tw: [900, 900, 'l'], m1: [900, 500, 'l'], m2: [1200, 500, 'l'] },
  { tw: [0, 300], da: [0, 300], m1: [0, 300], m2: [0, 300], tA: [300, 400], mka: [300, 400], mks: [300, 400], wa: [1000, 200], fd: [1000, 1200], mkx: [1000, 1200] },
  { ...leave, sun: [1500, 600, 'l'], cx: [1500, 1000, 'o'], pc: [800, 300], br: [1100, 300, 'l'], rope: [2600, 1100], jib: [2600, 1100], gold: [3700, 900], mp: [4600, 300, 'l'] },
];
const SAY = [0, 2600, 2500, 1100, 2600, 2600, 1100, 2600, 2600, 1100, 900, 3700], STOPS = LIST.map((_, k) => (k * 38) / 440), STANDS = LIST.map(() => 1200);
const act: Act = {
  enter: true, say: (i) => SAY[i] ?? 0, how: (i) => HOWS[i] ?? {},
  pose: (i, phone) => (i < 0 ? { ...OFF, ...(phone ? { ...POFF, ...TOOLBOX(1) } : null), tl: 1, tA: 1, ...LINE(15, phone, 1) } : poseOf(i, phone)),
  fx: (i, t, s, phone) => {
    /* the telephone really shakes, twice */
    if (i === 5) { const u = (t - 3000) / 1100; s.ring = u > 0 && u < 1 && (u < 0.4 || u > 0.6) ? 4 * Math.sin(u * 62.83) : 0; }
    /* on the phone the crane lowers its jib with the piece on it, and rolls a little so that the piece comes straight down */
    if (i === 11 && phone && t < 1e9) { const d = clamp((t - 1500) / 1000), l = clamp((t - 2600) / 1100); s.cx = 700 + (17.2 - 700) * (1 - (1 - d) ** 3) + (LOW.cx - 17.2) * l * l * (3 - 2 * l); }
  },
  paint: (g, s, V, phone) => { river(g, s, V); desk(g, s, V, geo(phone, Math.round(s.tl!))); minis(g, s, V); },
  dom: (s, el, phone) => {
    const tl = Math.round(s.tl!), G = geo(phone, tl), X = (d: number) => G.gx + d * G.dw;
    for (let j = 1; j <= 4; j++) { const t = el(`t${j}`); if (!t) continue; const on = tl === j && s.tA! > 0.01; showTool(t, { ...s, ta: on ? 1 : 0 }); if (!on) continue; t.style.opacity = String(s.tA); bars(t, s.sw!, G.bulge); const b = el(`b${j}`); if (b) { b.style.opacity = String(s.tA! * s.fr!); b.style.visibility = 'visible'; } }
    for (let j = 1; j <= 3; j++) if (tl !== j || s.tA! <= 0.01) { const b = el(`b${j}`); if (b) b.style.visibility = 'hidden'; }
    showMark(el('mk'), s); const tool = s.tA! > 0.01, ov = el('ov'); if (ov) ov.style.visibility = tool ? 'visible' : 'hidden';
    if (tool) { const was = el('was')!, gb = el('gb')!, fd = el('fd')!; if (was.dataset.g !== String(G.low)) { was.dataset.g = String(G.low); was.setAttribute('d', `M0 ${G.top - 14}V${G.low + 6}`); } was.style.opacity = String(s.wa! * s.tA!); was.style.transform = `translateX(${X(s.was!)}px)`; gb.style.opacity = s.gb! > 0 && tl === 1 ? '1' : '0'; gb.style.strokeDashoffset = String(1 - s.gb!); fd.setAttribute('width', String(Math.max(0, (s.fd! - 15) * G.dw))); for (let k = 0; k < 3; k++) { const e = el(`tk${k}`)!, p = Math.max(0, Math.min(1, s.tk! - k)); e.style.opacity = String(p); e.style.transform = `scale(${0.6 + 0.4 * p})`; } }
    showStrip(el, s, phone);
    const q = el('q'); if (q) q.style.opacity = String(s.qa); const tw = el('turn'); if (tw) { tw.style.visibility = s.tw! > 0.01 ? 'visible' : 'hidden'; [...tw.children].forEach((c, k) => { const p = Math.max(0, Math.min(1, k < 3 ? s.tw! - k * 0.7 : s.tw! - 2)), e = c as HTMLElement; e.style.opacity = String(p); if (k < 3) e.style.transform = `translateX(${(1 - p) * 40}px)`; }); }
  },
  warm: () => warm(['jib', 'body', 'hook', 'man1', 'man2', 'man3', 'man4', 'head', 'piece', 'desk', 'edge', 'she', 'car', 'tel', 'rain', 'snow', 'desk2', 'chair', 'slung', 'sun', 'land', 'bl', 'br']),
};
/** the days: the golden square of the day that was said, the days that go by crossed out, the piece in the square of the day it came, and (in a row) below them how far apart the two are */
export function showStrip(el: (k: string) => HTMLElement | null, s: Pose, phone: boolean) {
  const st = el('strip'); if (!st) return; st.style.opacity = String(s.sa); st.style.visibility = s.sa! > 0.01 ? 'visible' : 'hidden'; if (s.sa! <= 0.01) return;
  const sd = Math.round(s.sd!), cm = Math.round(s.cm!), day = Math.floor(s.day! + 0.001), pc = el('pc')!, br = el('br')!, [x, y] = dayAt(cm, phone), a = dayAt(Math.min(sd, cm))[0], b = dayAt(Math.max(sd, cm))[0];
  [...st.querySelectorAll<HTMLElement>('i')].forEach((q, k) => { if (k + 1 > sd && k + 1 <= day && k + 1 !== cm) q.dataset.gone = ''; else delete q.dataset.gone; });
  pc.style.opacity = String(s.pc); pc.style.transform = `translate(${x}px,${y}px)`; if (phone) { br.style.opacity = '0'; return; } br.setAttribute('d', `M${a} ${y + 21}v7H${b}v-7`); br.style.strokeDashoffset = String(1 - s.br!); br.style.opacity = s.br! > 0 ? '1' : '0';
}
export const Strip = ({ phone }: { phone: boolean }) => (
  <div data-k="strip" className="n-strip" aria-hidden="true">
    <p data-screen="days">Simulated,<br />invented people</p>
    {Array.from({ length: 25 }, (_, k) => { const [x, y] = dayAt(k + 1, phone); return <i key={k} style={phone ? { left: x - 20, top: y - 13 } : { left: x - 16.5 }} />; })}
    <svg viewBox={VIEW(phone)}><g data-k="pc" dangerouslySetInnerHTML={{ __html: PIECE }} /><path data-k="br" className="l" pathLength={1} style={{ strokeDasharray: 1 }} /></svg>
  </div>
);
/** every bar lies where it lay before (0) or where the tool has put it (1). The one that changes its desk takes the way of the arrow */
const moved = new WeakMap<Element, [SVGElement, number, number, number, boolean][]>();
function bars(t: HTMLElement, sw: number, bulge: number) {
  let l = moved.get(t); if (!l) moved.set(t, (l = [...t.querySelectorAll<SVGElement>('[data-b]')].map((e) => [e, +e.dataset.dx!, +e.dataset.dy!, +e.dataset.sx!, 'mv' in e.dataset] as [SVGElement, number, number, number, boolean]).filter((q) => q[1] || q[2])));
  const u = 1 - sw; for (const [e, dx, dy, sx, mv] of l) e.style.transform = u < 0.001 ? '' : `translate(${(dx * u + (mv ? 150 * bulge * Math.sin(Math.PI * u) : 0)).toFixed(1)}px,${(dy * u).toFixed(1)}px) scale(${(1 + (sx - 1) * u).toFixed(3)},1)`;
}
const TOOLS = (ph: boolean) => [A.tool(1, 0, 1, [0, 8], LIST[0]!.s![0], geo(ph, 1)), A.tool(2, 0, 2, [0, 1, 2], LIST[3]!.s![0], geo(ph, 2)), A.tool(3, 2, 3, [0], LIST[6]!.s![0], geo(ph, 3)), A.tool(4, 3, 3, [0], LIST[10]!.s![0], geo(ph, 4))];
/** what lies over a tool: the field the last one adds, the place where the line stood before, the bar that moves and its way, three ticks */
const OVER = (ph: boolean) => { const G = geo(ph, 1), L = geo(ph, 4), X = (d: number) => G.gx + d * G.dw, e = X(12), a = X(15) + 5, v = G.ys[8]!, q = G.bulge, m = G.bh / 2; return `<defs><pattern id="n-gh" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V7" style="stroke:#f4b81c;stroke-width:3.5"/></pattern></defs><rect data-k="fd" x="${L.gx + 15 * L.dw}" y="${L.top - 8}" width="0" height="${L.low - L.top + 4}" fill="url(#n-gh)"/><path data-k="was" class="was" d="M0 ${G.top - 14}V${G.low + 6}"/><g data-k="gb" pathLength="1"><rect x="${X(10) + 1.5}" y="${G.top}" width="${5 * G.dw - 3}" height="${G.bh}" rx="3" class="dash"/><path class="c" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:inherit" d="M${a} ${G.top + m}C${a + 140 * q} ${G.top + 60} ${e + 260 * q} ${v - 40} ${e + 12} ${v + m - 1}M${e + 25} ${v + m - 12}L${e + 11} ${v + m - 1}L${e + 27} ${v + m + 7}"/></g>${[0, 1, 2].map((k) => `<g transform="translate(${G.kx} ${G.ys[k]! + m})"><g data-k="tk${k}"><circle class="full" r="8.500"/><path class="lit" d="M-3.800 .2L-1 3L4 -3"/></g></g>`).join('')}`; };
const PIECE = A.signPiece(0.95), CRANE = A.signCrane(1.3), PIECE2 = A.signPiece(1.5), GAPS = [5, 7, 5];

export function Run() {
  const { sec, box, cv, pic, i, said, go, again, phone } = useStage(act, STOPS, STANDS), [plan, setPlan] = useState(false), n = LIST[i]!.n ?? 0;
  useEffect(() => { if (i !== 9) setPlan(false); }, [i]);
  const pick = (k: number) => go(LIST.findIndex((m) => m.n === k), false);
  return (
    <section ref={sec} id="tries" data-part="Four tools" className="n-st n-run" style={{ '--len': 440 } as CSSProperties}>
      <div ref={box} className="n-stage">
        <div ref={pic} key={phone ? 'p' : 'w'} className="n-pic">
          {TOOLS(phone).map((t, k) => <svg key={k} data-k={`t${k + 1}`} data-screen={LIST[[0, 3, 6, 10][k]!]!.id} viewBox={VIEW(phone)} role="img" aria-label={`${LIST[[0, 3, 6, 10][k]!]!.h} ${LIST[[0, 3, 6, 10][k]!]!.s![0]}`} dangerouslySetInnerHTML={{ __html: t }} />)}
          <svg data-k="ov" viewBox={VIEW(phone)} aria-hidden="true" dangerouslySetInnerHTML={{ __html: OVER(phone) }} />
          {[0, 3, 6].map((m, k) => <button key={m} type="button" data-k={`b${k + 1}`} data-screen="button" className={`n-do n-do${k + 1}`} tabIndex={i === m ? 0 : -1} onClick={again}>{LIST[m]!.s![1]}</button>)}
          <Strip phone={phone} />
          <Mark />
          <div data-k="q" className="n-q" aria-hidden="true">?</div>
          <div data-k="turn" className="n-turn" data-plan={plan ? '' : undefined}>
            {GAPS.map((late, r) => <div key={r} className="n-gap" style={{ top: phone ? 307 + r * 96 : 359 + [0, 136, 268][r]! }} aria-hidden="true">{Array.from({ length: late + 1 }, (_, k) => <i key={k} data-g={k ? undefined : ''}>{(k === 0 || k === late) && <svg viewBox="-25 -25 50 50" dangerouslySetInnerHTML={{ __html: k ? PIECE2 : CRANE }} />}</i>)}{plan && <b><u /></b>}</div>)}
            <div className="n-two" data-screen="turn"><button type="button" className="k-btn" data-size="s" data-quiet="" disabled={plan} tabIndex={i === 9 ? 0 : -1} onClick={() => setPlan(true)}>{LIST[9]!.s![0]}</button><button type="button" className="k-btn" data-size="s" data-quiet={plan ? undefined : ''} tabIndex={i === 9 ? 0 : -1} onClick={() => go(10)}>{LIST[9]!.s![1]}</button><p role="status">{plan ? 'You can’t list them all.' : ''}</p></div>
          </div>
        </div>
        <canvas ref={cv} aria-hidden="true" />
        <div className="n-nums" role="group" aria-label="The four tools" data-n="">{[1, 2, 3, 4].map((k) => <button key={k} type="button" aria-current={n === k ? 'step' : undefined} aria-label={`Tool ${k}`} onClick={() => pick(k)}><b>{k}</b></button>)}</div>
        <Words list={LIST} said={said} />
      </div>
    </section>
  );
}
