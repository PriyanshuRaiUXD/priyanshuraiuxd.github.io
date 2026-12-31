import { useEffect, useRef, useState, type ComponentType, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { usePhone } from '../../phone/when';
import { Btn, calm, calmMotion, useVisible } from '../../ui/kit';
import { Loose, paint } from '../../ui/lines';
import { INK, put, run, SECOND, sheet, type P, type Sheet } from './pen';
import { Src } from './sources';

/* Five ideas that were thrown away. Each is a note with a word on it, the first
   plan of this concept on top. The top one is lifted off and cancelled: a row of holes goes through it, as banks do
   with notes that are worth nothing any more. The word has two halves, so that on the small note the holes pass between them. */
type Demo = ComponentType<{ done: () => void }>;
const IDEAS: [string, string, ReactNode, Demo | null][] = [
  ['Approve', 'or Stop.', <>The first plan: you approve ten payments, and number 7 goes to a thief. The account is new, and no screen can tell you whether it’s real. That plan was a trap.</>, First],
  ['One more', 'warning.', <>In a 2014 study, people saw the same plain dialog box 20 times. Then the text changed, and 21% noticed. <Src of="dialog" /></>, Warning],
  ['97%', 'sure.', <>In one experiment with 72 people, showing the AI’s confidence changed when they relied on it. Their decisions didn’t get better. <Src of="sure" /></>, null],
  ['Always give', 'a reason.', <>In the dialog box study of 2014, 87% noticed when they had to retype the key text. But it took about 13 seconds, every time. <Src of="dialog" /> Here people write one thing, a name, and only when the account is new.</>, Retype],
  ['Planted fake', 'invoices.', <>Airports use planted pictures to measure their people. <Src of="airport" /> No proof was found that it makes them better. And here it would put a bill nobody owes into real books.</>, null],
];
/** the note: frame, a rosette without a value, and room for the word */
function draw(c: HTMLCanvasElement, note: Sheet, ros: Sheet) {
  const w = c.clientWidth, h = c.clientHeight, d = Math.min(2, devicePixelRatio || 1, 1100 / Math.max(1, w)); if (!w) return; c.width = Math.round(w * d); c.height = Math.round(h * d);
  /* one small renderer for all of them: the large one takes 0.2 s to start */
  paint(c, (L, w, h) => { const k = w / 1400, r = (h * 0.7) / 800, m: [number, number, number, number, number, number] = [r, 0, 0, r, w * 0.042, h * 0.15]; put(L, note, 'frame', [k, 0, 0, k, 0, 0], { color: INK, thick: 1.5 }); put(L, ros, ['outer', 'net', 'inner', 'fine'], m, { color: INK, thick: 1.1 }); put(L, ros, 'collar', m, { color: INK, thick: 1.7 });
    /* a value of nothing */
    const q: P[] = []; for (let i = 0; i <= 60; i++) { const t = (i / 60) * 2 * Math.PI; q.push([m[4] + r * (400 + 74 * Math.cos(t)), m[5] + r * (400 + 112 * Math.sin(t))]); } run(L, 'fe-zero', q, 2.2);
    /* the net behind the word: fine waves that leave its middle free */
    const l = new Loose(), x0 = w * 0.345, x1 = w * 0.955; for (let j = 0; j < 26; j++) { const y0 = h * 0.1 + (j / 25) * h * 0.8, mid = 1 - Math.abs(j / 25 - 0.5) * 2; let on = false; for (let i = 0; i <= 90; i++) { const u = i / 90, x = x0 + u * (x1 - x0), y = y0 + 5 * Math.sin(u * 9 + j * 0.34) * (1 - mid * 0.4), free = mid > 0.34 && u < 0.97; if (free || y < h * 0.09 || y > h * 0.91) { on = false; continue; } if (on) l.line(x, y); else l.move(x, y, 0.62); on = true; } } L.set('fe-net', l.data, l.n, true); L.draw('fe-net', { m: [1, 0, 0, 1, 0, 0], color: INK, alpha: 0.8 }); });
  /* and once more as small as it lies in the row when it is cancelled: squeezed by the browser its lines would break */
  const s = c.nextElementSibling as HTMLCanvasElement, k = 0.187 * Math.min(2, devicePixelRatio || 1), x = s.getContext('2d')!; s.width = Math.round(w * k); s.height = Math.round(h * k); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, s.width, s.height);
}
export function Ideas() {
  const phone = usePhone(), [gone, setGone] = useState(0), [tried, setTried] = useState<number[]>([]), [round, setRound] = useState(0), cvs = useRef<(HTMLCanvasElement | null)[]>([]), why = useRef<HTMLDivElement>(null), [see, , ever] = useVisible<HTMLDivElement>(0.02), all = gone >= IDEAS.length, by = useRef<'' | 'note' | 'why'>('');
  /* who works with the keyboard stands on the next note, or on its button, not on the one that is gone */
  const turn = (n: number, from: 'note' | 'why') => { by.current = from; setGone(Math.max(0, Math.min(IDEAS.length, n))); };
  /** filled as soon as nothing is left to try */
  const cancel = (i: number) => <Btn size="s" quiet={!!IDEAS[i]![3] && !tried.includes(i)} onClick={() => turn(i + 1, 'why')}>Cancel this idea</Btn>;
  /* the notes lie on the pile again, and what was pressed beside them is fresh too */
  const back = () => { setTried([]); setRound(round + 1); turn(0, 'note'); };
  useEffect(() => { const from = by.current; by.current = ''; if (!from) return; const to = see.current!.querySelector<HTMLElement>(all ? '.fe-stay button' : from === 'note' ? '.fe-note[data-top]' : '.fe-go > .k-btn, .fe-why > [data-on] > .k-btn');
    /* with less motion it takes a millisecond until it can be seen, and before that it takes no focus */
    const go = () => to?.focus({ preventScroll: true }), id = window.setTimeout(go, 40); go();
    /* one column, and the next words begin above the window: the pile comes back into sight */
    const [a, b] = [...see.current!.children].map((e) => e.getBoundingClientRect()); if (b!.top >= a!.bottom && b!.top < 72) window.scrollBy({ top: a!.top - 84, behavior: calmMotion() ? 'auto' : 'smooth' });
    return () => window.clearTimeout(id);
  }, [gone, all, see]);
  /* on the phone the part is only as high as what it says: no hole below a short idea */
  useEffect(() => { const box = why.current!, on = phone && box.querySelector<HTMLElement>(':scope > [data-on]'); if (!on) { box.style.height = ''; return; } const ro = new ResizeObserver(() => { box.style.height = `${on.offsetHeight}px`; }); ro.observe(on); return () => ro.disconnect(); }, [phone, gone]);
  useEffect(() => { if (!ever) return; let go = true, f = () => {}; void Promise.all([sheet('note'), sheet('rosette')]).then(([a, b]) => { if (!go) return; f = () => { void (async () => { for (const c of cvs.current) { await calm(); if (go && c) draw(c, a, b); } })(); }; f(); window.addEventListener('resize', f); }).catch(() => {}); return () => { go = false; window.removeEventListener('resize', f); }; }, [ever]);
  const key = (e: KeyboardEvent) => { if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); turn(gone + 1, 'note'); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); turn(gone - 1, 'note'); } };
  return (
    <section id="ideas" data-part="Five ideas, cancelled" className="c-sec fe-ideas">
      <h2 className="k-h c-h">Five ideas this concept threw away.</h2>
      <div className="fe-pile" ref={see} data-all={all ? '' : undefined}>
        <div className="fe-notes">
          <div className="fe-slots" aria-hidden="true">{IDEAS.map((x, i) => <i key={i} />)}</div>
          {IDEAS.map(([a, z], i) => { const off = i < gone, top = i === gone; return (
            <button key={a} type="button" className="fe-note" data-off={off ? '' : undefined} data-top={top ? '' : undefined} tabIndex={top || (all && i === IDEAS.length - 1) ? 0 : -1} aria-hidden={!top && !off ? true : undefined}
              aria-label={off ? `${a} ${z} Cancelled. Take it back.` : `${a} ${z} Cancel this idea.`} onKeyDown={key} onClick={() => turn(off ? i : i + 1, 'note')} style={{ '--i': i, '--d': i - gone, zIndex: off ? 30 + i : 20 - i } as CSSProperties}>
              <span className="fe-paper"><canvas ref={(c) => { cvs.current[i] = c; }} aria-hidden="true" /><canvas aria-hidden="true" /><b className="k-h">{a} {z}</b><b className="k-h" aria-hidden="true">{a}<br />{z}</b></span>
            </button>); })}
          <div className="fe-stay" data-on={all ? '' : undefined} inert={!all} aria-live="polite"><p className="k-h">What stayed: <em>one call.</em></p><p>None of the five asks anybody outside. <span>A call does.</span></p><button type="button" className="k-link" onKeyDown={key} onClick={back}>Lay the notes back</button></div>
        </div>
        {/* on the phone the button lies right below the row, at the same place for all five. In a low window it is out of sight after a try, so it stands below that once more */}
        {phone && <div className="fe-go" inert={all}>{cancel(Math.min(gone, IDEAS.length - 1))}</div>}
        <div className="fe-why" ref={why} aria-live="polite">
          {IDEAS.map(([a, , text, Demo], i) => <div key={a} data-on={i === gone ? '' : undefined} inert={i !== gone}><p>{text}</p>{Demo && <Demo key={round} done={() => setTried((t) => [...t, i])} />}{(!phone || tried.includes(i)) && cancel(i)}</div>)}
        </div>
      </div>
    </section>
  );
}

/** the button that was pressed is gone: the focus goes on to the one that came, never to nowhere */
function useNext(n: unknown) {
  const box = useRef<HTMLDivElement>(null), was = useRef(n);
  useEffect(() => { if (was.current === n) return; was.current = n; box.current?.querySelector('button')?.focus({ preventScroll: true }); }, [n]); return box;
}
/** a piece of the first plan, in its own colours and words. Two buttons, and no answer that the screen could have helped with */
const SAID = { '': ['Payment 7 of 10.', 'The order matches.'], approve: ['It went to a thief.', 'You had no way to check.'], stop: ['Right.', 'But you had no way to check.'] } as const;
function First({ done }: { done: () => void }) {
  const [did, set] = useState<keyof typeof SAID>(''), box = useNext(did), say = (d: 'approve' | 'stop') => { set(d); done(); };
  return (
    <div className="fe-try fe-first" ref={box} role="group" aria-label="The first plan">
      <div className="fe-old">
        <p>Please note our new bank details:<br /><span aria-hidden="true">IBAN LT** **** **** **** 8834</span><span className="k-hide">an IBAN that starts with LT and ends with 8834</span></p>
        <div><p key={did}>{SAID[did][0]} <span>{SAID[did][1]}</span></p>
          {/* a double press on Approve must not press Again as well */}
          <div>{did ? <button type="button" data-link="" onClick={(e) => { if (e.detail < 2) set(''); }}>Again</button> : <><button type="button" data-light="" onClick={() => say('approve')}>Approve</button><button type="button" onClick={() => say('stop')}>Stop</button></>}</div></div>
      </div>
      <small>A piece of the first screen, shortened.</small>
    </div>
  );
}
/** the same small box three times. In the third one the words are different. */
function Warning({ done }: { done: () => void }) {
  const [n, set] = useState(0), said = n >= 4, box = useNext(n), say = (k: number) => { set(k); done(); };
  return (
    <div className="fe-try" ref={box}>
      {n < 3 ? <div className="fe-dialog" role="group" aria-label={`Dialog box ${n + 1} of 3`}><p key={n}>{n < 2 ? 'Bank details have been updated. Continue?' : 'Bank account has been replaced. Continue?'}</p><div><button type="button" onClick={() => set(n + 1)}>Continue</button><i>{n + 1} of 3</i></div></div>
        : <div className="fe-dialog" data-ask=""><p>{said ? (n === 4 ? 'You did. This was only the third box, and you knew it was a test.' : 'The last box said that the account was replaced, not updated. That was only the third box, with nothing at stake.') : 'Did you see that the last box said something else?'}</p><div>{said ? <button type="button" onClick={() => set(0)}>Again</button> : <><button type="button" onClick={() => say(4)}>Yes</button><button type="button" onClick={() => say(5)}>No</button></>}</div></div>}
    </div>
  );
}
/** four digits, and what they cost */
function Retype({ done }: { done: () => void }) {
  const [v, set] = useState(''), t0 = useRef(0), [s, setS] = useState(0), ok = v === '4321', [on, setOn] = useState(false);
  useEffect(() => { if (!on || ok) return; const id = window.setInterval(() => setS((performance.now() - t0.current) / 1000), 100); return () => window.clearInterval(id); }, [on, ok]);
  return (
    <div className="fe-try fe-retype"><label><span>Type the last four digits of DE00 8765 4321 0987 65<b>43 21</b></span><input inputMode="numeric" autoComplete="off" maxLength={4} value={v} placeholder="0000" onChange={(e) => { const x = e.target.value.replace(/\D/g, ''); if (!on && x) { t0.current = performance.now(); setOn(true); } if (!x) { setOn(false); setS(0); } set(x); if (x === '4321') done(); }} /></label><p className="k-num" aria-live="off">{ok ? `Right, in ${s.toFixed(1)} seconds. Now every bill, every day.` : on ? `${s.toFixed(1)} s` : 'The clock starts with the first digit.'}</p></div>
  );
}
