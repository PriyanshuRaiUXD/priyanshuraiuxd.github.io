import { useEffect, useRef, useState } from 'react';
import { at, useBoard, useLine, useNear } from '../board/core/parts';
import { PROFILE } from '../data/profile';
import { Link } from '../lib/router';
import { Ask } from './Ask';
import { Strip, stripX, type StripX } from './Strip';
import './board.css';

/* "So who is asking?" The golden line of the board leaves the ground and is
   the way: cable, flight, crown, mountains, and comes down as a cursor. */
const TOP = 705 - 236;
export function Me() {
  const e = useBoard(), near = useNear(), bend = useLine(), x = useRef<StripX | null>(null), [done, setDone] = useState(false);
  const lift = (u: number) => { const s = x.current; if (!s) return; const head = u * 1500; bend((X) => { const p = X + 720, i = Math.max(0, Math.min(s.way.length - 1, p / 3)), k = Math.floor(i), v = s.way[k]! + ((s.way[k + 1] ?? s.way[k]!) - s.way[k]!) * (i - k), f = Math.max(0, Math.min(1, (head - p) / 60)); return v * f * f * (3 - 2 * f); }); };
  useEffect(() => { let on = true; if (near) void stripX().then((s) => { if (on) x.current = s; }).catch(() => {}); return () => { on = false; }; }, [near]);
  const cam = e.mode === 'camera';
  return (
    <>
      <h2 className="k-h b-me-h" {...at(88, 96, 560)}>So who is asking?</h2>
      <div className="b-p b-me" {...at(88, 176, 520)}>
        <p className="b-lead">In 2023 I was the user myself.</p>
        <p>I had just moved from Pune to Siegen and had to find my way through German paperwork myself. When something stops you and doesn’t say why, you remember it.</p>
        <p className="b-me-who">UX designer. {PROFILE.availability.en}.</p>
        <p className="b-two"><Link className="k-link" href="/about">More about me</Link><Link className="k-link" href="/cv">My CV</Link></p>
      </div>
      <div {...at(760, 104, 592)}><Ask /></div>
      {/* the towers stand in front of the line */}
      {cam && [[1102.9, 8.2, 566], [1223.0, 16.7, 560], [1258.5, 17.9, 560]].map(([l, w, t]) => <i key={l} className="me-gap" data-on={done ? '' : undefined} {...at(l!, t!, w, 100)} />)}
      <div className="me-b-strip" {...at(0, TOP, 1440, 250)}><Strip on={near} line={!cam} ms={2400} onTick={(u) => { lift(u); if (u > 0.75) setDone(true); }} /></div>
      {([[196, 'Pune', 'computer science'], [700, 'Siegen, 2023', 'master’s in HCI'], [1192, 'Munich, 2024', 'ZEISS, UX internship']] as const).map(([l, a, b]) => <p key={a} className="me-b-w" {...at(l - 170, 716, 340)}><b>{a}</b> <span>{b}</span></p>)}
      <i className="me-cursor" aria-hidden="true" {...at(1412, 676, 3, 27)} />
    </>
  );
}
