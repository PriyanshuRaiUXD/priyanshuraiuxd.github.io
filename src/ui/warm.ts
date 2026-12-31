import { calm } from './kit';

/* Every kind of shape the page paints for the first time (a ring inside a pill,
   words that lie at an angle, a dashed line ...) makes the browser build a
   small program for the graphics chip: 20 to 45 ms, always in the middle of a
   scroll, because that is when things appear. So all kinds are painted once in
   quiet moments after a page has opened, too faint to be seen. A new kind of
   shape in a project: add one here, then `node tools/why.mjs` shows if it helped. */
const one = (css: string) => `<i style="position:relative;width:120px;height:44px;${css}">Aa</i>`;
const KINDS = [
  'border-radius:99px;box-shadow:inset 0 0 0 1px rgb(255 255 255/.6)', 'border-radius:8px;background:#fff;box-shadow:inset 0 0 0 1.5px rgb(18 56 43/.5)', 'width:30px;height:30px;border-radius:50%;box-shadow:inset 0 0 0 1.5px #fff',
  'border-radius:99px;background:#12110f;box-shadow:0 0 0 1px rgb(255 255 255/.2)', 'width:20px;height:20px;border-radius:50%;background:#f4b81c;box-shadow:0 0 0 5px #12110f', 'border-radius:10px;background:#fff;box-shadow:0 0 0 1px rgb(28 34 44/.08),0 12px 30px -16px rgb(12 14 20/.45)',
  'border-radius:10px;border:1px dashed #fff', 'border-radius:10px;border:1px solid #fff', 'border:1.6px solid #fff;border-bottom:0;border-radius:10px 10px 0 0', 'border:solid #fff;border-width:0 4px 4px 0;border-bottom-right-radius:40px', 'height:300px;border:solid rgb(255 255 255/.5);border-width:0 4.4px 4.4px 0;border-bottom-right-radius:44px;will-change:transform', 'background:linear-gradient(#12110f 74%,rgb(18 17 15/0))', 'background:radial-gradient(circle,#cdd 1px,transparent 1.5px) 0 0/28px 28px', 'background:#fff;border-radius:4px;box-shadow:0 8px 22px -14px #000;-webkit-mask:radial-gradient(circle at 50% 50%,#0000 4px,#000 5px) 0 0/20px 100%;mask:radial-gradient(circle at 50% 50%,#0000 4px,#000 5px) 0 0/20px 100%;transform:rotate(-1.5deg)',
].map(one).concat([
  `<div style="transform:matrix(.98,.157,0,.98,20,10);opacity:.5;font-size:26px;will-change:opacity"><p style="opacity:.4">Aa</p><p style="opacity:.6">Aa</p></div>`,
  `<div style="position:relative;width:120px;height:80px;border-radius:14px;overflow:hidden;will-change:transform"><u style="position:absolute;inset:0;background:linear-gradient(#123,#456);transform:rotate(7deg);will-change:transform"></u></div>`,
  '<canvas width="600" height="400" style="width:200px;height:133px"></canvas>',
  `<div style="position:relative;width:200px;height:120px;overflow:hidden;background:#fff;transform:perspective(1300px) rotateX(-50deg);transform-origin:50% 100%;will-change:transform;backface-visibility:hidden"><p style="color:#000">Aa</p><i style="position:absolute;inset:0;opacity:.6;background:linear-gradient(rgb(0 0 0/.1),rgb(0 0 0/.42));will-change:opacity"></i></div>`,
  `<svg viewBox="0 0 150 86" width="150" height="86" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><rect x=".7" y=".7" width="148" height="84" rx="5" opacity=".34"/><rect x="84" y="58" width="56" height="14" rx="7" fill="currentColor"/><circle cx="128" cy="24" r="10"/><path d="M10 36h122q6 0 6 6v13" stroke-width="2.4"/><path d="M10 18h74" stroke-dasharray="3 2.4"/></svg>`,
]);
/** lines of canvas 2D: thin, thick, dashed, a curve that is filled */
const scribble = (c: HTMLCanvasElement) => { const g = c.getContext('2d')!; g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round'; for (const [w, a] of [[0.7, 0.4], [1.4, 1], [4, 1]] as const) { g.lineWidth = w; g.globalAlpha = a; const p = new Path2D(); for (let k = 0; k < 40; k++) { p.moveTo(10, 10 + k * 9); p.bezierCurveTo(200, 40 + k * 7, 300, k * 9, 590, 20 + k * 8); } g.stroke(p); } g.setLineDash([3, 6]); g.stroke(new Path2D('M10 380H590')); g.fill(new Path2D('M20 20C80 90 200 10 280 200L20 300Z')); };
const AT_ONCE = 6; let next = 0, runs = false, busy = 0;
const quiet = async () => { for (;;) { const w = 380 - (performance.now() - busy); if (w <= 0) { await calm(); if (performance.now() - busy > 380) return; } else await new Promise((r) => setTimeout(r, w)); } };
/** a few at a time, and only while nobody scrolls or presses. What is done stays done for the whole visit */
export function rehearse(after = 600) {
  if (typeof window === 'undefined' || next >= KINDS.length) return; if (!busy) for (const n of ['scroll', 'wheel', 'touchmove', 'pointerdown', 'keydown']) window.addEventListener(n, () => { busy = performance.now(); }, { passive: true, capture: true }); busy = Math.max(busy, performance.now() + after - 380);
  if (runs) return; runs = true;
  void (async () => {
    while (next < KINDS.length) {
      await quiet(); const el = document.createElement('div'); el.className = 'board'; el.inert = true; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'position:fixed;left:0;top:0;width:min(900px,100vw);z-index:99;opacity:.002;pointer-events:none;color:#fff;background:none;display:flex;flex-wrap:wrap;gap:8px';
      el.innerHTML = KINDS.slice(next, next + AT_ONCE).join(''); next += AT_ONCE; document.body.append(el); el.querySelectorAll('canvas').forEach(scribble); await new Promise((r) => setTimeout(r, 90)); el.remove(); await new Promise((r) => setTimeout(r, 40));
    }
    runs = false;
  })();
}
