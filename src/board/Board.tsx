import { memo, Suspense, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { Engine, NOTE_FAR } from './core/engine';
import type { Flow } from './core/flow';
import { Bar } from './core/chrome';
import { BoardCtx, StopCtx, useBoard, useView } from './core/parts';
import { H, wide } from './core/scene';
import type { StopDef } from './core/types';
import { worldOf } from './core/worlds';
import { early } from './home/scene';
import './home/home.css';

export type Host = Engine | Flow;

function Stop({ i, d }: { i: number; d: StopDef }) {
  const e = useBoard(), ref = useRef<HTMLElement>(null), live = useSyncExternalStore(e.subscribe, () => (e.view.live & (1 << i)) !== 0);
  useLayoutEffect(() => { e.roots[i] = ref.current; return () => { e.roots[i] = null; }; }, [e, i]);
  /* marked without React, or the whole screen would be built again */
  useLayoutEffect(() => { const f = () => ref.current?.toggleAttribute('data-now', e.view.stop === i); f(); return e.subscribe(f); }, [e, i]);
  const c = e.scene.pos[i]!, style: CSSProperties = e.mode === 'camera' ? { left: c.x - wide(d) / 2, top: c.y - H / 2, width: wide(d), height: H } : { background: d.ground ?? undefined };
  return (
    <StopCtx.Provider value={i}>
      <section ref={ref} data-stop={i} data-id={d.id} data-live={live ? '' : undefined} data-tone={d.tone} className="b-stop" aria-label={d.label} style={style}>
        <Suspense fallback={null}><d.View /></Suspense>
      </section>
    </StopCtx.Provider>
  );
}

export const Board = memo(function Board({ engine: e, stage, onMap }: { engine: Host; stage: React.RefObject<HTMLDivElement | null>; onMap: () => void }) {
  const world = useRef<HTMLDivElement>(null), far = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), dots = useRef<HTMLDivElement>(null), spacer = useRef<HTMLDivElement>(null);
  const [all, setAll] = useState(false), stops = e.scene.stops, F = e.scene.finale!.Note;
  useEffect(() => {
    const off = e.mode === 'camera' ? e.mount({ stage: stage.current!, world: world.current!, far: far.current!, canvas: canvas.current!, dots: dots.current!, spacer: spacer.current! }) : e.mount();
    /* the rest of the board is built once the first screen stands */
    const t = window.setTimeout(() => { void early().then(() => setAll(true)); }, 60);
    return () => { window.clearTimeout(t); off(); };
  }, [e, stage]);
  if (e.mode === 'flow') return (
    <BoardCtx.Provider value={e}><div ref={stage} className="b-flow">{(all ? stops : stops.slice(0, 1)).map((d, i) => <Stop key={d.id} i={i} d={d} />)}{all && <Suspense fallback={null}><F /></Suspense>}</div><Bar onMap={onMap} /></BoardCtx.Provider>
  );
  return (
    <BoardCtx.Provider value={e}>
      <div ref={spacer} aria-hidden="true" />
      <div ref={stage} className="b-stage">
        <div ref={dots} className="b-dots" aria-hidden="true" /><canvas ref={canvas} aria-hidden="true" />
        <Far far={far} />
        <div ref={world} className="b-world"><div className="b-zoom">{(all ? stops : stops.slice(0, 1)).map((d, i) => <Stop key={d.id} i={i} d={d} />)}{all && <Suspense fallback={null}><F /></Suspense>}</div></div>
        <Reveal />
      </div>
      <Bar onMap={onMap} />
    </BoardCtx.Provider>
  );
});

/** the board from far away: one card per project, on the question mark */
function Far({ far }: { far: React.RefObject<HTMLDivElement | null> }) {
  const e = useBoard() as Engine, v = useView(), px = (n: number) => `calc(${n.toFixed(1)}px * var(--fs))`, dot = e.scene.finale!.dot;
  return (
    <div ref={far} className="b-far" data-far={v.far ? '' : undefined}>
      {e.scene.stops.map((s, i) => { const c = e.scene.pos[i]!, w = wide(s), L = worldOf(s.id)?.Logo; return <button type="button" key={s.id} tabIndex={-1} aria-hidden="true" className="b-mini" data-tone={s.tone} data-under={!v.far && v.live & (1 << i) ? '' : undefined} onClick={() => e.go(i)} style={{ left: px(c.x - w / 2), top: px(c.y - H / 2), width: px(w), height: px(H), background: s.ground ?? '#fff', fontSize: px(190) }}>{L && <i><L /></i>}<span>{s.name}</span></button>; })}
      <div ref={(n) => { e.farDot = n; }} className="b-far-dot" data-under={!v.far && v.live & (1 << e.NOTE) ? '' : undefined} onClick={() => e.go(e.NOTE)} style={{ left: px(dot.x), top: px(dot.y), width: px(NOTE_FAR), height: px(NOTE_FAR), fontSize: px(NOTE_FAR * 0.2) }}>What’s yours?</div>
    </div>
  );
}
function Reveal() {
  const e = useBoard() as Engine, v = useView();
  return <div className="b-reveal" data-on={v.stop === e.REVEAL && v.arrived ? '' : undefined} aria-hidden={v.stop !== e.REVEAL}><h2 className="k-h">Behind every project is one question.</h2></div>;
}
