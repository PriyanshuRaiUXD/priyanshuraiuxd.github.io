import type { CSSProperties } from 'react';
import { BASE, river, warm } from './acts';
import * as A from './pen.js';
import { useStage, Words, type Act, type Pose } from './stage';
import { STORY } from './story';

/* THE TWO LAST WINDOWS. The finished tool as it is, the first screen of the prototype (on the phone the two parts of
   it that one can read there). Then the bridge once more, whole: the golden line runs over it from edge to edge. On
   the phone the camera stands so near the bridge that the piece that was missing fills the middle. */
const ONE = [0], STAND = [0];
const tried: Act = { pose: (_, phone) => ({ ...BASE, ...(phone ? { p0: 262, p1: 736, pa: 0.4 } : null) }), how: () => ({}), say: () => 0, paint: () => {} };
const SAYS = 'The first screen of Nexus PM on a Monday. The bridge will be ready on Wednesday, in five weeks. Nine desks are nine rows of work, the bridge is the last piece of work in the last row. This tool adds 8 days, and a golden line stands on the day of the crane, with a handle: pull, could it be earlier?';
export function Test() {
  const { sec, box, cv, pic, said, phone } = useStage(tried, ONE, STAND);
  return <section ref={sec} id="test" data-part="Not tried yet" className="n-st" style={{ '--len': 0 } as CSSProperties}><div ref={box} className="n-stage"><div ref={pic} key={phone ? 'p' : 'w'} className="n-pic n-real" data-screen="monday">{phone ? <><img src="/board/nexuspm/monday-head.webp" width={354} height={48} alt="" /><img src="/board/nexuspm/monday-line.webp" width={362} height={404} alt={SAYS} /></> : <img src="/board/nexuspm/monday.webp" width={960} height={600} alt={SAYS} />}</div><canvas ref={cv} aria-hidden="true" /><Words list={STORY.slice(18, 19)} said={said} /></div></section>;
}
const NEAR = 1.25, whole: Pose = { ...BASE, ra: 1, mid: 1, tr: 1, sunx: 1080, man: 4, cx: 700 }, close: Pose = { rk: NEAR, rx: 195 - 720 * NEAR, ry: 590 - A.DECK * NEAR, sunx: 720 + (296 - 195) / NEAR, suny: A.DECK + (336 - 590) / NEAR, sunk: 0.9, clip: 1, c0: 0, c1: 772, p0: 256, p1: 770 };
const end: Act = { enter: true, pose: (i, phone) => ({ ...whole, ...(phone ? close : null), ...(i < 0 ? null : { sun: 1, mp: 1, gold: 1700 }) }), how: () => ({ gold: [300, 1300], sun: [1500, 600, 'l'], mp: [1900, 300, 'l'] }), say: () => 0, paint: river, warm: () => warm(['land', 'trees', 'bl', 'br', 'mid', 'sun', 'man4', 'head']) };
export function End() {
  const { sec, box, cv, said } = useStage(end, ONE, STAND);
  return <section ref={sec} id="end" data-part="The bridge" className="n-st" style={{ '--len': 0 } as CSSProperties}><div ref={box} className="n-stage"><canvas ref={cv} role="img" aria-label="The bridge is whole. The golden line runs over it from one edge of the window to the other, and a man on it waves." /><Words list={STORY.slice(19, 20)} said={said} /></div></section>;
}
