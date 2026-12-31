import type { CSSProperties } from 'react';
import { ten, river, warm } from './acts';
import * as A from './pen.js';
import { poseOf, showStrip, Strip } from './Run';
import { useStage, Words, type Act, type How, type Pose } from './stage';
import { STORY } from './story';
import { Mark, showMark } from './Top';

/* WHAT CAME OUT. This part lies over the end of the one before, so its stage takes over the picture of the crane
   with the piece without a seam. Then the camera goes back: the crane of the bridge gets nine sisters, one for each
   of the last ten days the tool named. Eight of them have set their piece into the hole and the golden walkway runs
   on; two stand with an empty hook over the outline of the piece. Then all of half a year, as a hundred squares twice.
   Wide: five cranes in a row, twice, through the whole width. Phone: two in a row, five rows. */
const LIST = STORY.slice(15, 18);
const GRID = (ph: boolean): Pose => (ph ? { tns: 0.26, tx0: 22, ty0: 281, tdx: 195, tdy: 104, tcol: 2 } : { tns: 0.41, tx0: 43, ty0: 362, tdx: 281, tdy: 232, tcol: 5 });
const all = (ph: boolean): Pose[] => {
  const G = GRID(ph), pre: Pose = { ...poseOf(11, ph), ...G, tn: 1, ga2: 0, f1: 0, f2: 0, tcx: ph ? 32.5 : 0 }, far: Pose = { ...pre, rk: G.tns!, rx: G.tx0! - A.HOLE * G.tns!, ry: G.ty0! - (A.DECK - 74) * G.tns!, ra: 0, cx: 700, jib: 0, rope: 1, tcx: 0, sa: 0, mka: 0, tn: 10, gl0: 1, ...(ph ? { p0: 226, p1: 770, pa: 1 } : null) };
  return [pre, far, { ...far, ta2: 0, gl0: 0, ga2: 1, f1: 47, f2: 73, ...(ph ? { p0: 268, p1: 738, pa: 0.5 } : null) }];
};
const POSES = all(false), PHONE = all(true);
const HOWS: How[] = [{}, { sa: [0, 300], mka: [0, 300], cx: [0, 1], rk: [0, 1300], rx: [0, 1300], ry: [0, 1300], rope: [0, 1300], jib: [0, 1300], tcx: [0, 1300], ra: [300, 900], gl0: [1250, 300], tn: [1600, 1350, 'l'] }, { ta2: [0, 300], gl0: [0, 300], ga2: [250, 350], f1: [700, 900, 'l'], f2: [1800, 1300, 'l'] }];
const last = new WeakMap<Element, number>();
const act: Act = {
  veil: true, pose: (i, phone) => (phone ? PHONE : POSES)[Math.max(0, Math.min(2, i))]!, how: (i) => HOWS[i] ?? {}, say: (i) => [0, 1700, 450][i] ?? 0,
  paint: (g, s, V) => { river(g, s, V); ten(g, s, V); },
  dom: (s, el, phone) => { showStrip(el, s, phone); showMark(el('mk'), s); const r = el('res'); if (!r) return; r.style.opacity = String(s.ga2); r.style.visibility = s.ga2! > 0.01 ? 'visible' : 'hidden';
    [s.f1!, s.f2!].forEach((f, k) => { const b = r.children[k]!, n = Math.floor(f + 0.001); if (last.get(b) === n) return; last.set(b, n); [...b.querySelectorAll('i')].forEach((q, j) => { if (j < n) q.dataset.on = ''; else delete q.dataset.on; }); b.querySelector('b')!.textContent = String(n); }); },
  warm: () => warm(['land', 'bl', 'br', 'jib', 'body', 'hook', 'slung', 'man4', 'head', 'sun', 'ghost']),
};
const STOPS = [0, 0.14, 0.58], STANDS = [0, 1400, 1400], CRANE = [A.signCrane(1.5, 0), A.signCrane(1.5, 1)];
export function Result() {
  const { sec, box, cv, pic, said, phone } = useStage(act, STOPS, STANDS), s = LIST[2]!.s!;
  return (
    <section ref={sec} id="result" data-part="What came out" className="n-st n-res" style={{ '--len': 100 } as CSSProperties}>
      <div ref={box} className="n-stage">
        <div ref={pic} key={phone ? 'p' : 'w'} className="n-pic">
          <Strip phone={phone} /><Mark />
          <div data-k="res" className="n-hund" role="img" aria-label={`${s[0]}: 47 of 100. ${s[2]}: 73 of 100, ${s[4]}.`}>{[0, 2].map((k) => <div key={k}><div>{Array.from({ length: 100 }, (_, j) => <i key={j} />)}</div><p data-n=""><b>0</b></p><p data-screen="result">{s[k]}</p><svg viewBox="-25 -25 50 50" aria-hidden="true" dangerouslySetInnerHTML={{ __html: CRANE[k ? 1 : 0]! }} />{k > 0 && <small data-screen="result">{s[4]}</small>}</div>)}</div>
        </div>
        <canvas ref={cv} aria-hidden="true" />
        {/* the first of these words stand in the part before: there they are read, here they only keep the picture the same */}
        <Words list={LIST} said={said} mute={0} />
      </div>
    </section>
  );
}
