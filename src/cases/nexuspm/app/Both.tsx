/* both devices in one place, for the stage of the page and for the lab. Whoever sets them by hand takes Desk and Phone from ./index and leaves this file out */
import { shell } from '../../figma/shell';
import { Desk, type DeskProps } from './Desk';
import { is, useSize, type Vars } from './parts';
import { Phone, type PhoneProps } from './Phone';
import { useTry } from './state';

/** the phone in its engraved frame, as wide and as high as the place it gets */
export function Handset(p: PhoneProps) {
  const [ref, w, h] = useSize(), s = shell(w || 300, h || 650, 'phone');
  return <div ref={ref} className="np-hand"><svg width={s.W} height={s.H} style={{ left: -s.x, top: -s.y }} aria-hidden="true"><path d={s.rule} strokeWidth="0.85" opacity="0.8" /><path d={s.out} strokeWidth="1.5" /><path d={s.inner} strokeWidth="0.9" /></svg><div style={{ borderRadius: w * 0.105 }}><Phone {...p} /></div></div>;
}
/** THE STAGE OF THE PAGE: one try after the other with the world below it, and at the end of the fourth the whole tool. The plan stands in the middle, and glides to the left as soon as somebody's phone comes up. A narrow place shows only the plan, it brings the phone itself */
export function Both(p: DeskProps) {
  const [, store, S] = useTry(p.version, p.store), up = !!S.who, [ref, W] = useSize(), slim = W < 760, wide = Math.min(1092, W), /** the page gives the whole window, so the two keep away from its edges */ pad = p.version ? Math.max(24, (W - 1360) / 2) : 0;
  return <div ref={ref} className="np-both" data-up={is(up)} style={{ '--pad': `${pad}px` } as Vars}>{W > 0 && (slim ? <div className="np-one"><Desk {...p} /></div> : <><div style={{ width: up ? Math.min(wide - 62, W - 330 - 2 * pad) : wide, transform: `translateX(${up ? pad : (W - wide) / 2}px)` }}><Desk {...p} sheet={false} near={up} /></div>{!S.stage && <Handset store={store} />}</>)}</div>;
}
