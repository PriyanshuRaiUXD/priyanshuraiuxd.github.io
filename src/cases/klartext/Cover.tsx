import { useRef } from 'react';
import { usePhone } from '../../phone/when';
import { calmMotion, useVisible } from '../../ui/kit';
import { BUTTON, button, hand, machine, SLOT, sorts, IBAN, TOUCH, W3 } from './machine';
import { curve, line, look, push, smooth, to, upTo, type P } from './pen';
import { useSheet } from './stage';
import type { M } from '../../ui/lines';

/* The first picture: a finger presses "Send request", larger than the first
   window, and the sleeve runs out above the facts. The button goes down two
   units and stops, and nothing else happens. That is the question of the title. */
const ROW = sorts(IBAN), MS = 2.4;
export function Finger({ on: wanted = true }: { on?: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null), phone = usePhone(), [see, on] = useVisible<HTMLDivElement>(0.02), st = useRef({ p: 0, press: 0, wait: 0.35 });
  const wake = useSheet(cv, ['field', 'button', 'hand'], on && wanted, (h, W, H, dt) => {
    const s = st.current, calm = calmMotion(); s.p = calm ? 1 : Math.min(1, s.p + dt / MS); const p = s.p, z = phone ? 1 : H < 260 ? (H - 4) / 372 : Math.min((H - 150) / 390, W / 1180), px = Math.min(1.15, z);
    const c = phone ? look([885, 1080], [208, H * 0.44], z) : look([590, 872], [W / 2, 4], z), m: M = [z, 0, 0, z, c.x, c.y], g = (a: number, b: number) => line(a, b, p);
    if (p >= 1) { if (s.wait > 0) s.wait -= dt; else if (s.press < 1) s.press = calm ? 1 : Math.min(1, s.press + dt / 0.55); } const deep = 2 * smooth(0, 0.16, s.press) * (1 - smooth(0.62, 0.95, s.press));
    machine(h, m, { row: ROW.map((q, i) => ({ ...q, a: g(0.6 + i * 0.006, 0.64 + i * 0.006) })), grow: (n) => (n === 'case' ? g(0.12, 0.34) : n === 'rail' ? g(0.24, 0.4) : n === 'lid' || n === 'heads' || n === 'glass' ? g(0.26, 0.52) : n.startsWith('ring') || n === 'shadow' ? g(0.3, 0.55) : n === 'row' ? 1 : g(0.42, 0.66)) });
    const far = phone ? 535 : 430, b: P = [BUTTON.offset[0] + far, BUTTON.offset[1] - far * 0.158], mb = push(m, b[0], b[1]); button(h, mb, { press: deep, u: g(0.62, 0.84) });
    /* the golden line comes in from the left and climbs onto the glass */
    const l = to(m, W3(-60, 40, 90)), way = [...curve([[-20, l[1] + 40 * px], [Math.max(-10, l[0] - 190 * px), l[1] + 40 * px], [Math.max(-8, l[0] - 80 * px), l[1] + 16 * px], to(m, W3(0, 40, 90)), to(m, W3(24, 40, 85))]), to(m, W3(890, 40, 85))]; h.gold(upTo(way, smooth(0, 0.6, p)), 3.6 * px); if (p > 0.62) h.gold([to(m, W3(SLOT(26) + 33, 41, 85)), to(m, W3(SLOT(26) + 33, 90, 85))], 3.2 * px);
    const tip = to(mb, [TOUCH[0], TOUCH[1]]), away = (1 - smooth(0.8, 1, p)) * 60; if (p > 0.78) hand(h, [tip[0] + away, tip[1] + away * 0.7 + deep * 0.67 * z], (phone ? 0.62 : 0.66) * z, { u: g(0.78, 0.97) });
    if (!phone) h.fade(H < 260 ? H - 34 : H - 130, H - 4);
    return p < 1 || s.press < 1;
  });
  return <div ref={see} className="kt-cover" data-portal="klartext"><canvas ref={cv} role="img" aria-label="An engraving. A finger presses a button that says Send request. Behind it lies a text field, built like a machine, with a bank number of metal letters in it." onPointerDown={() => { const s = st.current; if (s.p >= 1) { s.press = 0; s.wait = 0; wake(); } }} /></div>;
}
