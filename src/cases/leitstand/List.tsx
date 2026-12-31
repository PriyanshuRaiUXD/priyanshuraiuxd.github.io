import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { Btn, calmMotion, forget, keep, kept, Seg, useSticky, useVisible } from '../../ui/kit';
import { usePhone } from '../../phone/when';
import { clock, loadNight, plain, type Alarm, type Night } from './data';
import { alarm, clamp, GOLD, mix, smooth, WARN, Way, type P } from './pen';
import { at, type View } from './scene';
import { Loose } from '../../ui/lines';
import { usePaint } from './use';

/* THE LIST, the usual screen, and it is a fair one: it can be sorted and filtered, and whoever
   finds the cause in it gets the credit. */
const CAUSE = 'PDI-101', TWIN = 'PI-102', WORD = ['', 'high', 'medium', 'low'];
type Area = 'all' | 'water' | 'pumps' | 'reactor' | 'product';
const AREA: Record<string, Area> = { 'PDI-101': 'water', 'PI-104': 'water', 'FI-105': 'water', 'LI-101': 'water', 'PI-102': 'pumps', 'VI-103A': 'pumps', 'VI-103B': 'pumps', 'II-103A': 'pumps', 'II-103B': 'pumps', 'P-101A': 'pumps', 'P-101B': 'pumps', 'P-101': 'pumps', 'FI-301': 'product', 'TI-301': 'product', 'LI-302': 'all' };
/** what happened just before, after the reasons in the simulation */
const BEFORE: Record<string, string> = { 'TI-204': 'TI-205', 'TIC-204': 'TI-205', 'TI-205': 'FI-204', 'TI-210': 'FI-105', 'TI-207': 'FI-208', 'FI-208': 'FI-105', 'FI-204': 'FI-105', 'FI-301': 'FI-105', 'TI-301': 'FI-301', 'LI-101': 'P-101', 'FI-105': 'PI-104', 'PI-104': 'P-101', 'P-101': 'P-101B', 'P-101B': 'PI-102', 'P-101A': 'PI-102', 'II-103A': 'P-101A', 'II-103B': 'P-101B', 'VI-103A': 'PI-102', 'VI-103B': 'PI-102', 'PI-102': 'PDI-101' };
let gold: Way | null = null;

export function List() {
  const [n, setN] = useState<Night | null>(null), [by, setBy] = useState<'time' | 'priority'>('time'), [area, setArea] = useState<Area>('all'), [pick, setPick] = useState<Alarm | null>(null), [tries, setTries] = useState(0), [end, setEnd] = useState<'found' | 'shown' | null>(null), [near, setNear] = useState<Alarm | null>(null);
  const phone = usePhone(), cv = useRef<HTMLCanvasElement>(null), [see, on] = useVisible<HTMLDivElement>(0.05), st = useRef({ t: 0, near: null as string | null, pick: null as Alarm | null, t0: 0, cam: 0.5, z: 0, v: null as View | null });
  /* it stands exactly where the flight into the second screen ends, and waits behind it until then */
  const sec = useSticky<HTMLElement>(() => { sec.current!.dataset.cut = sec.current!.getBoundingClientRect().top <= 0.6 ? 'in' : ''; }) as RefObject<HTMLElement | null>;
  useEffect(() => { void loadNight().then((x) => { gold = new Way(x.golden); setN(x); const was = kept<'found' | 'shown'>('ls.list'); if (was) { setEnd(was); const a = x.event.find((q) => q[1] === CAUSE)!; setPick(a); st.current.pick = a; st.current.t0 = 9; } }).catch(() => {}); }, []);
  const rows = useMemo(() => { const l = (n?.event ?? []).filter((a) => area === 'all' || (AREA[a[1]] ?? 'reactor') === area); return by === 'time' ? l : [...l].sort((a, b) => a[3] - b[3] || a[0] - b[0]); }, [n, by, area]);
  useEffect(() => { st.current.t = 0; }, [rows]);
  const press = (a: Alarm, how: 'found' | 'shown' = 'found') => { setPick(a); st.current.pick = a; st.current.t0 = calmMotion() ? 9 : 0; if (a[1] === CAUSE) { setEnd(how); keep('ls.list', how); } else if (a[1] !== TWIN) setTries((x) => x + 1); };
  const again = () => { setPick(null); st.current.pick = null; setEnd(null); setTries(0); st.current.t = 0; forget('ls.list'); };

  usePaint(cv, on, (night, dt) => {
    const s = st.current, calm = calmMotion(), cut = sec.current!.getBoundingClientRect().top <= 0.6 ? 'in' : ''; if (sec.current!.dataset.cut !== cut) sec.current!.dataset.cut = cut; s.t = calm ? 99 : s.t + dt; s.t0 += dt; const k = night.lamps[s.near ?? s.pick?.[1] ?? '']; if (phone) { const want = k ? k[0] / 2400 : s.pick ? 0.3 : 0.5; s.cam += (want - s.cam) * (calm ? 1 : 1 - Math.exp(-dt * 6)); }
    return `${Math.min(s.t, rows.length * 0.1 + 1).toFixed(2)}:${Math.min(s.t0, 4).toFixed(2)}:${s.near}:${s.pick?.[0]}:${s.pick?.[1]}:${s.cam.toFixed(3)}`;
  }, (sc, W, H) => {
    const s = st.current, z = phone ? 0.36 : W / 2400, v: View = { z, x: phone ? clamp(W / 2 - s.cam * 2400 * z, W - 2400 * z, 0) : W - 2400 * z, y: H - 770 * z }, night = sc.n, l = new Loose(), p = s.pick, tag = p?.[1], win = tag === CAUSE, noise = p?.[4] === 'n';
    sc.plant(v, { a: 1, least: phone ? 0.6 : 0.72 }); const g = gold ?? (gold = new Way(night.golden));
    /* the way from the cause to the reactor, along the real pipes */
    const run = win ? smooth(0, 1, s.t0 / 2.4) : 0; if (win) sc.h.gold(g.piece(0, Math.max(0.001, run)).map((q) => at(v, q)), 3);
    if (tag === TWIN) { const a = night.lamps[TWIN]!, u = smooth(0, 1, s.t0 / 0.8), q = [...g.piece(0, 0.155), [732, 724.7] as P, a].map((x) => at(v, x)); sc.h.gold(new Way(q).piece(0, Math.max(0.01, u)), 3); }
    if (p && !win && !noise && tag !== TWIN && tag) { const a = night.lamps[tag], b = night.lamps[BEFORE[tag] ?? '']; if (a && b) { const u = smooth(0.12, 0.7, s.t0), A = at(v, a), B = at(v, b), c: P = [mix(A[0], B[0], 0.5), Math.min(A[1], B[1]) - 26], q: P[] = []; for (let i = 0; i <= 24; i++) { const t = (i / 24) * u, w = 1 - t; q.push([w * w * A[0] + 2 * w * t * c[0] + t * t * B[0], w * w * A[1] + 2 * w * t * c[1] + t * t * B[1]]); } sc.h.run(q, 1.4); const e = q[q.length - 1]!; l.clear().dot(e[0], e[1], 5); sc.h.free(l); } }
    /* the lamps: slowly, in the order of the list; the one under the pointer comes forward */
    l.clear(); const seen = new Set<string>(); rows.forEach((a, i) => { const t = a[1], q = night.lamps[t]; if (seen.has(t) || !q) return; seen.add(t); const u = clamp((s.t - i * 0.1) / 0.16); if (u <= 0) return; if (noise && t === tag) return; const [x, y] = at(v, q), hot = s.near === t || (!win && tag === t && !s.near), way = win ? smooth(0.02, 0.06, run - where(g, q)) * (1 - smooth(0.12, 0.3, run - where(g, q))) : 0; alarm(l, x, y, u, mix(phone ? 0.8 : 0.62, 1.25, hot ? 1 : way)); }); sc.h.free(l, { color: WARN, over: true });
    if (p && noise && tag && night.lamps[tag]) { const [x, y] = at(v, night.lamps[tag]!); l.clear(); for (let i = 0; i <= 18; i++) { const a = i * 0.349, X = x + 6 * Math.cos(a), Y = y + 6 * Math.sin(a); if (i) l.line(X, Y); else l.move(X, Y, 1.2); } sc.h.free(l, { alpha: 0.6 }); }
    if (win) { const [x, y] = at(v, g.at(run)); l.clear().dot(x, y, 7); sc.h.free(l, { color: GOLD, over: true }); }
  });
  const hint = (a: Alarm | null) => { st.current.near = a?.[1] ?? null; setNear(a); }, say = near ?? pick;
  /* somebody comes with the keyboard, straight from the night: the list has to be there */
  const into = () => { const e = sec.current!, y = e.getBoundingClientRect().top; if (!phone && y > 0.6) { e.dataset.cut = 'in'; window.scrollTo({ top: Math.ceil(y + scrollY), behavior: 'instant' }); } };
  const says = !pick ? null : pick[1] === CAUSE ? (end === 'shown' ? ['The strainer.', 'Its alarm was there for less than two minutes, with low priority.'] : ['You found it.', 'It was there for less than two minutes, with low priority. The reason was in the list, but late.']) : pick[1] === TWIN ? ['Very close.', 'This is the same fact from the other side: the pumps pull, and the water can’t follow.'] : pick[4] === 'n' ? ['Not this one.', `${pick[6]} It has nothing to do with this night.${pick[1] === 'LI-302' ? ' It isn’t even in this picture.' : ''}`] : ['One step further back.', pick[6]];
  return (
    <section ref={sec} id="list" data-part="The list" className="ls-list" data-cut="" onFocus={into}><div ref={see} className="ls-list-in" data-g="">
      <div className="ls-list-l">
        <h2 className="k-h c-h">Two of these <span className="ls-one">forty-two</span> name the cause.</h2><p className="ls-list-p">This is the usual screen: a list. Sort it as you like, and press the line that you think names the cause.</p>
        <div className="ls-list-c"><Seg label="Sort the alarms" value={by} onChange={setBy} options={[['time', 'By time'], ['priority', 'By priority']] as const} /><label><span>Part of the plant</span><select value={area} onChange={(e) => setArea(e.target.value as Area)}><option value="all">all</option><option value="water">cooling water</option><option value="pumps">pumps</option><option value="reactor">reactor</option><option value="product">product</option></select></label></div>
        <ol data-rows="" aria-label="The alarms from 03:38 to 03:50">{rows.map((a) => { const over = a[5] !== null; return <li key={`${a[0]}${a[2]}`}><button type="button" aria-pressed={pick === a} data-over={over ? '' : undefined} data-cause={end && a[1] === CAUSE ? '' : undefined} onClick={() => press(a)} onPointerEnter={(e) => { if (e.pointerType !== 'touch') hint(a); }} onPointerLeave={() => hint(null)} onFocus={() => hint(a)} onBlur={() => hint(null)}><i className="k-num">{clock(a[0], true)}</i><span>{WORD[a[3]]}</span><b>{a[2]}</b><em>{over ? 'over' : <Ring />}</em></button></li>; })}</ol>
      </div>
      <div className="ls-list-r">
        <canvas ref={cv} role="img" aria-label="The plant, small. Every alarm of the list lights up at its place." />
        <p className="ls-list-w">{say ? <><b>In plain words:</b> {plain(say)}.</> : phone ? 'Press a line and see where it rings below.' : 'Point at a line: here you read it in plain words, and above you see where it rings.'}</p>
        <div className="ls-list-a" aria-live="polite">{says && <><h3 className="k-h">{says[0]}</h3><p>{says[1]}</p></>}</div>
        <div className="ls-list-b">{end ? <Btn size="s" quiet onClick={again}>Look again</Btn> : tries >= 2 && <Btn size="s" quiet onClick={() => press(n!.event.find((a) => a[1] === CAUSE)!, 'shown')}>Show me</Btn>}</div>
      </div>
      <p className="ls-list-n" data-on={end ? '' : undefined} aria-hidden={!end}>The first draft of this concept said nobody could find it in a list. That was wrong. What no list can show is the hour before.</p>
    </div></section>
  );
}
/** how far along the way a lamp stands: the way runs from left to right */
const where = (g: Way, q: P) => { let best = 1, d = 1e9; for (let i = 0; i <= 40; i++) { const p = g.at(i / 40), e = Math.hypot(p[0] - q[0], p[1] - q[1]); if (e < d) { d = e; best = i / 40; } } return best; };
export const Ring = () => <svg className="ls-ring" viewBox="-15 -15 30 30" aria-label="still ringing" role="img"><circle r="6" /><path d="M0-9.500V-14M0 9.500V14M-9.500 0H-14M9.500 0H14M-6.700-6.700l-3.200-3.200M6.700-6.700l3.200-3.200M-6.700 6.700l-3.200 3.200M6.700 6.700l3.200 3.200" /></svg>;
