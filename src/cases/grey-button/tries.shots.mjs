/* THE PICTURES OF THE TRIES AND OF THE DESIGN, out of the same HTML the Figma file is built from
   (draw/apps/grey-button/app/screens). Run it again whenever those screens change:

     node tools/lane.mjs node site/src/cases/grey-button/tries.shots.mjs            all of them, and tries.spots.ts
     node tools/lane.mjs node site/src/cases/grey-button/tries.shots.mjs pane       only one kind: pane, phone or use

   They go to site/public/cases/grey-button/:
     pane-<moment>.webp    the desk screen without the list of orders and without the strip of the prototype: the order,
                           its button and what the button says. 1120 x 478, double size. Tries.tsx shows it up to 1 : 1.
     phone-<moment>.webp   the phone screen as it stands on a short phone, 390 x 520, three times its size.
     use-w.webp, use-w-0.webp ... use-p-4.webp
                           the first screen of each of the six versions, whole, as it stands in Figma: what waits in the
                           drawn device before anybody presses (Design.tsx). -0 is the button of today, -1 to -4 are the
                           four tries, the plain name is the design.
   tries.spots.ts says where in each picture something can be pressed. It is measured in the same run, so that a
   press always lands on what the picture shows. */
import { createRequire } from 'node:module'; import { spawnSync } from 'node:child_process'; import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { dirname, join } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire('C:/Anshu Files/Claude/hci-topics/portfolio/.tools/')('playwright');
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '../../../..'), from = join(root, 'draw/apps/grey-button/app/screens'), to = join(root, 'site/public/cases/grey-button'), tmp = mkdtempSync(join(tmpdir(), 'grey-shots-')), only = process.argv[2];
mkdirSync(to, { recursive: true });

/** the moments of the five tries, the same names on the desk (w-) and on the phone (p-) */
const MOMENTS = ['1-items', '2-items', '2-error', '3-items', '3-tip', '3-later', '3-later-tip', '4-items', '4-list', '5-items', '5-open'];
/* Each kind: its size in px of the design, how many times that it is saved, and what is left out of the screen.
   The window of the error stands in the middle of the screen. In a smaller picture it stands in the middle of that. */
const PANE = { name: 'pane', from: 'w', w: 1120, h: 478, times: 2, css: '.strip, .list { display: none !important; } .wide { width: 1120px !important; height: 852px !important; } .window { left: 350px !important; top: 172px !important; }' };
const PHONE = { name: 'phone', from: 'p', w: 390, h: 520, times: 3, css: '.strip { display: none !important; } .phone { height: 520px !important; } .window { top: 148px !important; }' };
/** what can be pressed in a picture: the name of the place, and where it stands in the screen. Two entries = from the top of the first to the foot of the second */
const PLACES = { send: ['.send', '.gone'], ok: ['.window .small'], close: ['.sheet-head .small'], answer: ['.answer', ['.sheet-line', '.sheet-then']] };

const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--allow-file-access-from-files'] }), spots = {};
try {
  /* one page for each kind, and the three kinds side by side: so the whole run stays well under a minute */
  const page = (times) => b.newPage({ viewport: { width: 1600, height: 1100 }, deviceScaleFactor: times });
  const open = async (p, screen, css) => { await p.goto(pathToFileURL(join(from, `${screen}.html`)).href); if (css) await p.addStyleTag({ content: css }); await p.evaluate(() => document.fonts.ready); };
  const moments = async (kind) => {
    const p = await page(kind.times), at = {};
    for (const m of MOMENTS) {
      await open(p, `${kind.from}-${m}`, kind.css); const box = await p.locator('[data-screen]').boundingBox();
      await p.screenshot({ path: join(tmp, `${kind.name}-${m}.png`), clip: { x: box.x, y: box.y, width: kind.w, height: kind.h } });
      at[m] = await p.evaluate(([places, x0, y0]) => {
        const found = {}, rect = (s) => document.querySelector(s)?.getBoundingClientRect();
        for (const [name, tries] of Object.entries(places)) for (const t of tries) {
          const a = rect(Array.isArray(t) ? t[0] : t), z = Array.isArray(t) ? rect(t[1]) : a; if (!a || !z) continue;
          found[name] = [a.left - x0, a.top - y0, a.width, z.bottom - a.top].map(Math.round); break;
        }
        return found;
      }, [PLACES, box.x, box.y]);
    }
    /* where the button is hidden, a press lands on the place where it stands in the next try */
    at['1-items'].send ??= at['2-items'].send;
    spots[kind.name] = { w: kind.w, h: kind.h, at };
  };
  const use = async (d) => {
    const p = await page(d === 'w' ? 1.5 : 2.5);
    for (let v = 0; v <= 5; v++) { await open(p, `${d}-${v}-items`); await p.locator('[data-screen]').screenshot({ path: join(tmp, v === 5 ? `use-${d}.png` : `use-${d}-${v}.png`) }); }
  };
  await Promise.all([(!only || only === 'pane') && moments(PANE), (!only || only === 'phone') && moments(PHONE), (!only || only === 'use') && use('w'), (!only || only === 'use') && use('p')]);
} finally { await b.close(); }

if (!only) writeFileSync(join(here, 'tries.spots.ts'), `/* written by tries.shots.mjs. Do not change by hand: change the screens and run it again.
   Where something can be pressed in the pictures of the tries, in px of the picture: left, top, width, height.
   send = the button (or the empty place where it stood), ok = the button in the window of the error,
   close = the button that closes a sheet on the phone, answer = the lines of the answer. */
export type Box = readonly [x: number, y: number, w: number, h: number];
export interface Spots { w: number; h: number; at: Record<string, { send?: Box; ok?: Box; close?: Box; answer?: Box }> }
export const SPOTS: { pane: Spots; phone: Spots } = ${JSON.stringify(spots)};
`);

/* small files: these are flat drawings of a program, so the picture without any loss is also the smallest one. Several at a time, it is slow work */
const py = `import sys, os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
t, o = sys.argv[1:3]
def one(f):
    p = os.path.join(o, f.replace('.png', '.webp')); Image.open(os.path.join(t, f)).convert('RGB').save(p, lossless=True, quality=90, method=5); return os.path.getsize(p)
with ThreadPoolExecutor(6) as pool: sizes = list(pool.map(one, sorted(os.listdir(t))))
print(len(sizes), 'pictures', round(sum(sizes) / 1024), 'kB')`;
const r = spawnSync('python', ['-c', py, tmp, to], { encoding: 'utf8' }); console.log(r.stdout || r.stderr);
