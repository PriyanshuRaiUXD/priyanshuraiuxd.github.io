/* ONE VISITOR WALKS THROUGH THE TRIES, in one page, and a picture is taken of every moment. From the folder studio-portfolio:

     node tools/lane.mjs node site/src/cases/grey-button/tries.walk.mjs shots/grey2/F3-hand-w.png hand
       [--w 1440 --h 810 --phone --reduced --dpr 2 --cols 4 --cell 720 --sizes]

   hand    picks "Add a hint" in the window before, arrives, presses through all five tries and the window of the error
   scroll  only scrolls: the page presses by itself (--at "0.11 0.2 ..." = the places, as shares of the section)
   end     presses View in the picture of the last try: the page leads to the design
   keys    the same with Tab, Enter and Space
   flick   scrolls through the whole section in under a second: every moment still shows, in order
   leap    jumps into the middle: the stage is there at once
   --sizes says every text below 16 px and the size of everything that can be pressed. It prints what the stage shows after each step. */
import { createRequire } from 'node:module'; import { spawnSync } from 'node:child_process';
const { chromium } = createRequire('C:/Anshu Files/Claude/hci-topics/portfolio/.tools/')('playwright');
const argv = process.argv.slice(2), [out, scenario] = argv, a = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1]; }, has = (k) => argv.includes('--' + k), phone = has('phone');
const W = +a('w', phone ? 390 : 1440), H = +a('h', phone ? 844 : 810);
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] }), files = [], err = [], notes = [];
try {
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: +a('dpr', 1), isMobile: phone, hasTouch: phone, reducedMotion: has('reduced') ? 'reduce' : 'no-preference' }), p = await c.newPage(); p.setDefaultTimeout(9000);
  await p.routeWebSocket(/.*/, () => {});
  p.on('pageerror', (e) => err.push(String(e).slice(0, 400))); p.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) err.push(m.text().slice(0, 300)); });
  await p.goto(`http://localhost:5310/case/grey-button${a('query', '')}`); await p.waitForSelector('.c-case'); await p.waitForTimeout(1500);
  const shot = async (name) => { const f = out.replace(/\.png$/, `-${String(files.length).padStart(2, '0')}-${name}.png`); await p.screenshot({ path: f }); files.push(f); };
  const press = async (sel, wait = 1700) => { const l = p.locator(sel).first(); if (phone) await l.tap(); else await l.click(); await p.waitForTimeout(wait); };
  const say = async (name) => { const s = await p.evaluate(() => { const st = document.querySelector('.gt-stage'); if (!st) return null; const card = document.querySelector('.gt-card').getBoundingClientRect(), q = (s) => document.querySelector(s); return { way: st.dataset.way, answered: 'answered' in st.dataset, asks: 'asks' in st.dataset, pic: q('.gt-new')?.getAttribute('src')?.split('/').pop(), card: [Math.round(card.width), Math.round(card.height)], knows: q('.gt-knows b')?.textContent, ask: q('.gt-asks b')?.textContent, y: Math.round(scrollY), over: document.documentElement.scrollWidth - innerWidth, sticky: Math.round(st.getBoundingClientRect().top) }; }); notes.push(`${name}: ${JSON.stringify(s)}`); };
  const to = async (sel, t) => { await p.evaluate(([sel, t]) => { const e = document.querySelector(sel), y = e.getBoundingClientRect().top + scrollY; scrollTo(0, t === undefined ? y : y + (e.offsetHeight - innerHeight) * t); }, [sel, t]); await p.waitForTimeout(900); };
  const rail = (k) => `.gt-names li:nth-child(${k}) button`;
  if (scenario === 'hand') {
    await to('#turn'); await shot('turn');
    await press('.s-picks li:nth-child(3) button', 2200); await say('picked hint'); await shot('arrived-hint');
    await press('.gt-spot[data-k=send]'); await say('hint tip'); await shot('hint-tip');
    await press('.gt-spot[data-k=send]'); await say('hint later'); await shot('hint-later');
    await press('.gt-spot[data-k=send]'); await say('hint later tip'); await shot('hint-later-tip');
    await press(rail(4), 900); await say('list'); await shot('list');
    await press('.gt-spot[data-k=send]'); await say('list open'); await shot('list-open');
    await press(rail(5), 900); await shot('all');
    await press('.gt-spot[data-k=send]'); await say('all open'); await shot('all-open');
    await press(rail(1), 900); await say('hide'); await shot('hide');
    await press('.gt-spot[data-k=send]', 2200); await say('hide pressed'); await shot('hide-pressed');
    await press(rail(2), 900); await shot('error');
    await press('.gt-spot[data-k=send]'); await say('error window'); await shot('error-window');
    await press('.gt-spot[data-k=ok]', 900); await say('error ok'); await shot('error-ok');
  } else if (scenario === 'scroll') {
    /* whoever only scrolls: a wheel, a tenth of a window at a time */
    await to('#tries', 0); await say('top'); await shot('s-000');
    const len = await p.evaluate(() => (document.querySelector('#tries').offsetHeight - innerHeight) / innerHeight);
    const stops = (a('at', '0.11 0.2 0.27 0.34 0.42 0.5 0.58 0.66 0.74 0.82 0.93 1')).split(' ').map(Number); let at = 0;
    for (const t of stops) { const steps = Math.max(1, Math.round((t - at) * len / 0.06)); for (let i = 0; i < steps; i++) { await p.evaluate((d) => scrollBy(0, d), ((t - at) * len * H) / steps); await p.waitForTimeout(90); } at = t; await p.waitForTimeout(1500); await say(`t ${t}`); await shot(`s-${String(Math.round(t * 100)).padStart(3, '0')}`); }
    await p.evaluate((h) => scrollBy(0, h * 0.5), H); await p.waitForTimeout(900); await shot('s-after');
  } else if (scenario === 'end') {
    await to('#tries', 0.95); await p.waitForTimeout(1500); await shot('all-open');
    await press('.gt-spot[data-k=answer]', 2200); await say('to design'); await shot('design');
    await p.evaluate(() => scrollBy(0, innerHeight * 0.9)); await p.waitForTimeout(900); await shot('design-2');
    await to('#who'); await shot('who');
  } else if (scenario === 'keys') {
    await to('#tries', 0); await p.waitForTimeout(600);
    await p.locator('.gt-spot').first().focus(); await p.waitForTimeout(300); await shot('focus-spot');
    await p.keyboard.press('Enter'); await p.waitForTimeout(1900); await say('enter on hide'); await shot('enter');
    await p.keyboard.press('Tab'); await p.waitForTimeout(300); await shot('tab-1'); notes.push('focus: ' + await p.evaluate(() => document.activeElement?.getAttribute('aria-label')));
    await p.keyboard.press('Tab'); await p.waitForTimeout(300); notes.push('focus: ' + await p.evaluate(() => document.activeElement?.getAttribute('aria-label')));
    await p.keyboard.press('Enter'); await p.waitForTimeout(1200); await say('enter on rail 2'); await shot('rail-2');
    await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(300); notes.push('focus: ' + await p.evaluate(() => document.activeElement?.getAttribute('aria-label')));
    await p.keyboard.press('Space'); await p.waitForTimeout(1900); await say('space on error'); await shot('space'); notes.push('focus: ' + await p.evaluate(() => document.activeElement?.getAttribute('aria-label') + ' | status: ' + document.querySelector('#tries [role=status]')?.textContent));
  } else if (scenario === 'flick' || scenario === 'leap') {
    await to('#tries', 0); await p.waitForTimeout(500);
    await p.evaluate(() => { window.seen = []; const st = document.querySelector('.gt-stage'), t0 = performance.now(), f = () => { const v = `${st.dataset.way}${'answered' in st.dataset ? '+' : ''}${'asks' in st.dataset ? '?' : ''}`; if (window.seen.at(-1)?.[1] !== v) window.seen.push([Math.round(performance.now() - t0), v]); }; f(); new MutationObserver(f).observe(st, { attributes: true }); });
    if (scenario === 'flick') await p.evaluate(async () => { const e = document.querySelector('#tries'), all = e.offsetHeight - innerHeight; for (let y = 0; y < all * 0.9; y += 70) { scrollBy(0, 70); await new Promise(requestAnimationFrame); } });
    else await p.evaluate(() => { const e = document.querySelector('#tries'); scrollTo(0, e.getBoundingClientRect().top + scrollY + (e.offsetHeight - innerHeight) * 0.7); });
    await p.waitForTimeout(scenario === 'flick' ? 7000 : 1800); notes.push('seen: ' + JSON.stringify(await p.evaluate(() => window.seen))); await say('after'); await shot(scenario);
  }
  if (has('sizes')) notes.push('small text: ' + JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#tries *')].filter((e) => e.children.length === 0 && e.textContent.trim() && e.getClientRects().length && !e.closest('.k-hide') && parseFloat(getComputedStyle(e).fontSize) < 16 && getComputedStyle(e).clipPath === 'none').map((e) => `${e.className || e.tagName} ${getComputedStyle(e).fontSize} "${e.textContent.slice(0, 20)}"`))), 'targets: ' + JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#tries button')].map((e) => { const r = e.getBoundingClientRect(), a = getComputedStyle(e, '::after'), g = a.content !== 'none' ? 10 : 0; return `${e.getAttribute('aria-label')?.slice(0, 18)} ${Math.round(r.width + g)}x${Math.round(r.height + g)}`; }))));
} catch (e) { console.log(String(e).slice(0, 500)); } finally { await b.close(); }
console.log(notes.join('\n')); if (err.length) console.log('ERRORS\n' + [...new Set(err)].slice(0, 8).join('\n'));
spawnSync('python', ['tools/contact.py', out, a('cols', phone ? 5 : 3), a('cell', phone ? 390 : 720), ...files], { stdio: 'inherit' });
