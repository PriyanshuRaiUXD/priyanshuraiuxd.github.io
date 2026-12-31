import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { usePhone } from '../../phone/when';
import { Knots, useTries } from '../tries';
import { Face, Hand, Letter } from './app/Hand';
import { Phone } from './app/Phone';
import { app, ends, type State } from './app/state';
import { ANSWER, AT, BOTH, LABEL, NAMES, QUESTION, STAND, STOPS, TRY, type Answer, type No } from './app/tries';
import { busy, dentist, TABLE } from './atWork';
import { clamp, ease, Go, gold, got, lerp, put, still, type Pen } from './doll';
import { Draw, type DrawHandle } from './Draw';
import { Glass } from './Glass';
import { Silas } from './Silas';
import './app/app.css';

/* THE FOUR TRIES. One phone stands still where the engraved one stood in window
   1, the dentist works to its left, the numbers lie on the golden line, and only
   what is to the right of it changes. What a stop shows, says and does stands in
   app/tries.ts. Here is only where things stand, and what is drawn around them.
   Words and knots come from the store and not from the place on the page: whoever
   scrolls fast still sees every failure to its end. */
/** one piece of the store: the stage doesn't render on every frame of the pull */
const usePart = <T,>(f: (s: State) => T): T => useSyncExternalStore(app.on, () => f(app.get()), () => f(app.get()));
interface Geo { W: number; H: number; phone: boolean; k: number; /** upper edge of the 810 units */ top: number; /** the glass, left */ left: number; /** golden line */ y: number; row: number; /** room for the dentist */ she: boolean; /** the words don't fit beside the phone and stand above it */ over: boolean; /** the app on a phone, in the tries 1, 2 and 3 to 4 */ foot: number; low: boolean }
function fit(W: number, H: number, phone: boolean): Geo {
  if (phone) return { W, H, phone, k: 1, top: 0, left: 0, y: 80, row: W, she: true, over: false, foot: Math.min(224, Math.round(H * 0.3)), low: H < 700 };
  const k = clamp(Math.min(H / 810, W / 1440), 0.69, 1.34), left = W / 2 - 158.5 * k, row = Math.max(256, 304 * k), over = left - 40 < 400 * k, top = over ? Math.max(170, H - 760 * k) : Math.max((H - 810 * k) / 2, 78 - 82 * k); return { W, H, phone, k, top, left, y: Math.round(603 * k + top), row, she: left - 56 * k - row > 179 * k, over, foot: 0, low: false };
}
const WORDS = [1, 2, 3, 4] as const, both = ['alarm', 'face'] as const;

export function Tries() { const phone = usePhone(); return <Stage key={String(phone)} phone={phone} />; }
function Stage({ phone }: { phone: boolean }) {
  const [near, setNear] = useState(false), t = useTries(STOPS, (_, into) => setNear(into > 0.9), STAND), box = useRef<HTMLDivElement>(null), say = useRef<HTMLDivElement>(null), [G, setG] = useState<Geo | null>(null);
  const q = usePart((s) => s.shot), answer = usePart((s) => s.answer), end = usePart(ends), v = usePart((s) => s.version || 1) as No, words = q.words, n = typeof words === 'number' ? words : 3, asks = words === 'ask', after = words === 'answer' || words === 'both';
  useLayoutEffect(() => { const e = box.current!, f = () => { if (e.clientWidth) setG((o) => (o && o.W === e.clientWidth && o.H === e.clientHeight ? o : fit(e.clientWidth, e.clientHeight, phone))); }; f(); const ro = new ResizeObserver(f); ro.observe(e); return () => ro.disconnect(); }, [phone]);
  /* a hand has gone on: the page moves to that moment, too, and only then */
  const go = useRef(t); go.current = t; const on = useCallback((m: string) => { const k = (AT as readonly string[]).indexOf(m); if (k >= 0 && k !== go.current.i) go.current.go(k); }, []);
  const at = AT[t.i], dev = useMemo(() => ({ version: t.at, at }), [t.at, at]);
  /* the answer that was pressed is gone: whoever uses the keys goes on with the other one, and after the last one on the phone */
  const pressed = useRef(false), decide = (a: Answer) => { pressed.current = true; app.decide(a); };
  useEffect(() => { if (!pressed.current) return; const e = document.activeElement; if (e && e !== document.body && !say.current?.contains(e)) { pressed.current = false; return; } if (after) say.current?.querySelector<HTMLElement>('button[data-on]')?.focus({ preventScroll: true }); else if (!asks) { pressed.current = false; box.current?.querySelector<HTMLElement>('.n-in')?.focus({ preventScroll: true }); } }, [words, answer, after, asks]);
  const art = useArt(G);

  const line = (one: No) => (one === 3 && asks ? <p className="k-h nnr-q">{QUESTION}</p> : <p>{one === 3 && after ? <>{ANSWER[answer].line}{words === 'both' && <> {BOTH}</>}</> : TRY[one].line}</p>);
  const speech = <div ref={say} className="nnr-say">
    {WORDS.map((one) => <div key={one} data-on={n === one ? '' : undefined} aria-hidden={n === one ? undefined : true}><h2 className="k-h">{TRY[one].head[0]} <br />{TRY[one].head[1]}</h2><div key={one === 3 ? `${asks}${after ? answer + words : ''}` : 0} className="nnr-l">{line(one)}</div></div>)}
    <div className="nnr-a" role="group" aria-label={QUESTION} data-count={asks ? 2 : after ? 1 : 0}>{both.map((a) => <button key={a} type="button" className="k-btn" data-quiet="" data-on={asks || (after && a !== answer) ? '' : undefined} onClick={() => decide(a)}>{ANSWER[a].button}</button>)}</div>
  </div>;
  const row = <Knots names={NAMES} at={v} tied={q.knots} onAt={t.pick} className="nnr-row" />, label = <p className="nnr-label" data-off={phone && (asks || after) ? '' : undefined}>{LABEL}</p>;

  return (
    <section ref={t.sec} id="tries" data-part="The tries" className="nnr-sec">
      <div ref={box} className="nnr-stage" data-near={near ? '' : undefined} data-over={G?.over ? '' : undefined} data-low={G?.low ? '' : undefined} data-words={words} data-down={phone && v === 1 && end ? '' : undefined} style={G ? { '--k': G.k, '--top': `${G.top}px`, '--left': `${G.left}px`, '--y': `${G.y}px`, '--row-w': `${G.row}px`, '--foot-h': `${G.foot}px`, '--H': `${G.H}px` } as CSSProperties : undefined}>
        {G && (phone ? <>
          {row}{speech}{label}
          <i className="nnr-down" data-on={v === 1 && end ? '' : undefined} style={{ height: G.low ? 300 - 78 : 352 - 78 }} aria-hidden="true" />
          <div className="nnr-app" data-screen="app" data-try={words === 'both' ? 2 : v}><She g={G} v={v} off={q.off} here={v === 1 || q.string === 'home'} /><Phone {...dev} onAt={on} edge /><Letter {...dev} /></div>
          <div className="nnr-hand" data-screen="hand"><Hand {...dev} art={art} /></div>
        </> : <>
          <i className="nnr-gold" style={{ left: 0, width: 57 * G.k }} aria-hidden="true" /><i className="nnr-gold" style={{ left: 56 * G.k + G.row - 1, width: G.left - 56 * G.k - G.row - (end ? 24 : 10) * G.k }} aria-hidden="true" />
          {row}{speech}{label}<She g={G} v={v} off={q.off} />
          <div className="nnr-you" data-screen="app" style={{ left: G.left, top: G.top + 90 * G.k, width: 289 * G.k, height: 625.5 * G.k }}><Glass k={G.k}><Phone {...dev} onAt={on} /></Glass>
            <i className="nnr-gold" data-off={end ? undefined : ''} style={{ left: -25 * G.k, width: 38 * G.k, top: G.y - G.top - 90 * G.k }} aria-hidden="true" /><i className="nnr-gold" data-off={/tied|tight/.test(q.string) ? undefined : ''} style={{ left: 288 * G.k, width: 25 * G.k, top: G.y - G.top - 90 * G.k }} aria-hidden="true" /><Letter {...dev} /></div>
          <div className="nnr-hand" data-screen="hand" style={{ left: G.left + 289 * G.k, top: G.top, width: G.W - G.left - 289 * G.k, height: 810 * G.k }}><Hand {...dev} art={art} /></div>
        </>)}
      </div>
    </section>
  );
}

/** the engravings that lie behind and before the coins: they are painted once and move with the hand */
function useArt(G: Geo | null) {
  return useMemo(() => {
    if (!G) return {}; const { phone, k, foot, H, W } = G, plates = [phone ? 'tall' : 'hand'] as const, wide = W / 390, high = H - foot - 264;
    const hand = (names: string[]) => <Draw className="nnr-cv" plates={plates} from={0} place={() => (phone ? [wide, 0, high - 854 * wide] : [k, -850.5 * k, 11 * k])} paint={(g: Pen) => { const P = got(plates[0]); for (const m of names) put(g, P, m, { cover: m !== 'sleeve' && !m.endsWith('shade') }); }} />;
    return { hand: hand(phone ? ['hand.shade', 'hand'] : ['shade', 'hand']), cuff: hand(phone ? ['cuff'] : ['cuff', 'sleeve']), phone: (x: ReactNode, z: number) => <Glass k={z}>{x}</Glass>, face: <Silas /> };
  }, [G]);
}

/** The dentist beside the phone. She works and never looks up. In try 4 a slack string hangs between your phone and the coin on her table, and one day it falls */
function She({ g: G, v, off, here = true }: { g: Geo; v: No; off: boolean; /** on a phone the string of the visitor needs her place until it is home */ here?: boolean }) {
  const { phone } = G, z = phone ? 0.46 : 1, k = phone ? 1 : G.k, cv = useRef<DrawHandle>(null), st = useRef({ tie: new Go(0), fall: new Go(0), until: 0 }), tied = v === 4 && here;
  useEffect(() => { const s = st.current, now = performance.now(), ms = (n: number) => (still() ? 0 : n); s.tie.to(tied ? 1 : 0, ms(320), now, ms(tied ? 300 : 0)); if (off && tied) s.fall.to(1, ms(620), now, ms(700), (u) => u * u); else s.fall.set(0); s.until = now + 1500; cv.current?.again(); }, [tied, off]);
  /* her hand: one small movement every four seconds, and nothing is drawn in between */
  useEffect(() => { if (still() || !here) return; const id = window.setInterval(() => { st.current.until = Math.max(st.current.until, performance.now() + 760); cv.current?.again(); }, 4000); return () => window.clearInterval(id); }, [here]);
  /* units of the stage. x = the middle of her stool, y = the ground */
  const x = phone ? 32 : 0, y = phone ? 74 : 168, coin = 11.5 * z;
  const paint = (c: Pen, now: number) => {
    const s = st.current, tie = s.tie.at(now), fall = s.fall.at(now), P = got('dentist'); if (!P) return true;
    if (tie > 0 && fall < 1) {
      /* from the edge of your phone down in a bow and up to the coin. When it falls the coin lets go first */
      const a: [number, number] = phone ? [x + 100, y + 1] : [154, y - 152], b: [number, number] = [x + (TABLE.coin + 7) * z, y - (TABLE.high + 12) * z], A = ease(clamp(fall * 1.6 - 0.6)), B = ease(clamp(fall * 1.25)), low = phone ? 6 : 58, p: number[] = [];
      for (let i = 0; i <= 14; i++) { const u = i / 14, sag = 4 * u * (1 - u), f = lerp(B, A, u), X = lerp(b[0] + B * 10 * z, a[0], u) + Math.sin(u * 9) * 3 * f, Y = lerp(b[1], a[1], u) + low * sag * (1 - f); p.push(X, Math.min(y + 1, lerp(Y, y + 1, f))); }
      c.globalAlpha = tie; gold(c, p, phone ? 2 : 2.4); c.globalAlpha = 1;
    }
    dentist(c, P, 's', x, y, z, { work: still() ? 0 : busy((now - (s.until - 760)) / 1000), thick: phone ? 1.7 : undefined }); return now < s.until;
  };
  return <div className="nnr-she" data-off={here ? undefined : ''} style={phone ? { left: 0, top: -74, width: 140, height: 78 } : { left: G.left - 189 * k, top: G.y - 168 * k, width: 186 * k, height: 176 * k, visibility: G.she ? undefined : 'hidden' }} aria-hidden="true">
    <Draw ref={cv} className="nnr-cv" plates={['dentist']} from={0} place={() => [k, phone ? 0 : 26 * k, 0]} paint={(c, s) => paint(c, s.now)} />
    <i className="nn n-coin nnr-coin" data-open="" data-off={v === 1 ? '' : undefined} style={{ '--r': `${coin * k}px`, left: (x + (phone ? 0 : 26) + TABLE.coin * z - 11.5 * z) * k, top: (y - TABLE.high * z - 23 * z) * k } as CSSProperties}><Face /></i>
  </div>;
}
