import { useMemo, type KeyboardEvent } from 'react';
import { hertz, moves, TONES, type Ear } from './ear';
import { frac, useToneDrag } from './panes';

/** the control: all 320 pictures in a row, each as high as the eardrum moves in it. It is the only thing one has to move. */
export function Strip({ tone, ear, set, run, onRun }: { tone: number; ear: Ear; set: (t: number) => void; run: boolean; onRun: () => void }) {
  const drag = useToneDrag(set), f = frac(tone);
  const d = useMemo(() => { let s = ''; for (let i = 0; i < TONES; i++) { const x = ((i + 0.5) / TONES) * 1000, h = 3 + moves(i / (TONES - 1), ear) * 20; s += `M${x.toFixed(1)} ${(25 - h).toFixed(1)}V${(25 + h).toFixed(1)}`; } return s; }, [ear]);
  const key = (ev: KeyboardEvent) => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 20, PageDown: -20 }[ev.key]; if (k) { ev.preventDefault(); set(Math.max(1, Math.min(TONES, tone + k))); } else if (ev.key === 'Home' || ev.key === 'End') { ev.preventDefault(); set(ev.key === 'Home' ? 1 : TONES); } };
  return (
    <div className="v-ctl">
      <button type="button" className="v-play" aria-label={run ? 'Stop' : 'Play all sounds'} onClick={onRun}><svg viewBox="0 0 20 20" aria-hidden="true">{run ? <path d="M6 4.500h2.800v11H6zM11.200 4.500H14v11h-2.800z" /> : <path d="M6 3.800 16 10 6 16.200Z" />}</svg></button>
      <p className="v-now"><b className="k-num">sound {tone}</b><small>of 320</small></p>
      <div className="v-strip" role="slider" tabIndex={0} aria-label="Sound" aria-valuemin={1} aria-valuemax={TONES} aria-valuenow={tone} aria-valuetext={`sound ${tone} of 320, ${Math.round(hertz(tone))} hertz`} onKeyDown={key} {...drag} data-drag-me="">
        <svg viewBox="0 0 1000 50" preserveAspectRatio="none" aria-hidden="true"><path d={d} /></svg><small>low</small><small>high</small><i style={{ left: `${f * 100}%` }}><s className="k-grip" /></i>
      </div>
    </div>
  );
}
