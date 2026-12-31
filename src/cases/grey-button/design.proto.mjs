/* THE DESIGN WITH A STAND-IN FOR FIGMA (site/lab/figma-fake.html), as long as the real file has no link. From the folder studio-portfolio:

     node tools/lane.mjs node site/src/cases/grey-button/design.proto.mjs shots/grey2/F3-proto-w.png [--phone] [--short]

   It gives the page an entry for data/figma.ts as the lead will write it, and checks: the prototype stands in the page and the
   program does not, the row has the five tries, the picture of the design waits in the device, nothing is asked from Figma
   before the press, a phone gets the phone screens, a number opens that try, the last try leads here, and
   "View this order in the program" further down opens the program alone in the window. About 40 seconds:
   without an app id the page waits 13 seconds for Figma's second load, twice. */
import { createRequire } from 'node:module'; import { spawnSync } from 'node:child_process';
const { chromium } = createRequire('C:/Anshu Files/Claude/hci-topics/portfolio/.tools/')('playwright');
const argv = process.argv.slice(2), out = argv[0], phone = argv.includes('--phone'), files = [], err = []; let bad = 0;
const ok = (t, y, more = '') => { console.log(`${y ? '  ok ' : '  NO '} ${t} ${y ? '' : more}`); if (!y) bad++; };
const b = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const c = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 810 }, isMobile: phone, hasTouch: phone }), p = await c.newPage(); p.setDefaultTimeout(12000); await p.routeWebSocket(/.*/, () => {});
  p.on('pageerror', (e) => err.push(String(e).slice(0, 300))); p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) err.push(m.text().slice(0, 200)); });
  await p.addInitScript(() => {
    const ids = {}, fake = {}; for (const d of ['w', 'p']) for (let v = 0; v <= 5; v++) { ids[`${d}-${v}-items`] = `${d}${v}`; fake[`${d}${v}`] = `/cases/grey-button/use-${d}${v === 5 ? '' : `-${v}`}.webp`; }
    localStorage.setItem('fake', JSON.stringify(fake));
    window.prDemo = { 'grey-button': { link: `${location.origin}/lab/figma-fake.html`, size: [1440, 900], kind: 'screen', home: location.origin, final: 'w-5-items', whole: 'https://www.figma.com/design/closed', ids } };
  });
  await p.goto('http://localhost:5310/case/grey-button'); await p.waitForSelector('.c-case'); await p.waitForTimeout(1500);
  const shot = async (n) => { const f = out.replace('.png', `-${files.length}-${n}.png`); await p.screenshot({ path: f }); files.push(f); }, press = async (l, w = 900) => { if (phone) await l.tap(); else await l.click(); await p.waitForTimeout(w); };
  const inside = () => p.frames().find((f) => f.url().includes('figma-fake')), screen = async () => (await inside().getAttribute('#i', 'src')).split('/').pop();
  ok('the prototype stands in the page, the program does not', !!(await p.$('#use.f-try')) && !(await p.$('#runs')));
  ok('the headline', (await p.textContent('#use h2')) === 'So the button says it.');
  ok('the five tries in the row, the last one is shown', (await p.$$('#use .t-row button')).length === 5 && (await p.getAttribute('#use .t-row button[aria-current]', 'aria-label')).includes('What, where, who'));
  ok('the quiet link', (await p.textContent('.gt-also a')) === 'It also runs in the browser' && (await p.getAttribute('.gt-also a', 'href')) === '/run/grey-button');
  await p.evaluate(() => document.querySelector('#use').scrollIntoView()); await p.waitForTimeout(900); await shot('still');
  await p.evaluate(() => document.querySelector('.gt-also').scrollIntoView({ block: 'end' })); await p.waitForTimeout(700); await shot('also'); if (argv.includes('--short')) throw new Error('short run');
  await p.evaluate(() => document.querySelector('#use').scrollIntoView()); await p.waitForTimeout(500);
  const still = await p.getAttribute('#use .f-glass img', 'src');
  ok('the picture of the design waits in the device', still === (phone ? '/cases/grey-button/use-p.webp' : '/cases/grey-button/use-w.webp'), still);
  ok('nothing was asked from Figma', !inside());
  await press(p.locator('#use .f-press .k-btn'), 400); await shot('asking'); await p.waitForSelector('#use[data-state=live]', { timeout: 16000 }); await p.waitForTimeout(500); await shot('live');
  ok(`it opens the design of this device: ${await screen()}`, (await screen()) === (phone ? 'use-p.webp' : 'use-w.webp'));
  if (phone) { await press(p.locator('#use .f-bar button')); }
  await press(p.locator('#use .t-row button').nth(2), 400); await p.waitForSelector('#use[data-state=live]', { timeout: 16000 }); await p.waitForTimeout(600); await shot('version-3');
  ok(`a number opens that version: ${await screen()}`, (await screen()) === (phone ? 'use-p-3.webp' : 'use-w-3.webp'));
  if (phone) { await press(p.locator('#use .f-bar button')); }
  /* the last try hands over to the prototype */
  await p.evaluate(() => { const e = document.querySelector('#tries'); scrollTo(0, e.getBoundingClientRect().top + scrollY + (e.offsetHeight - innerHeight) * 0.95); }); await p.waitForTimeout(1600);
  await press(p.locator('.gt-spot[data-k=answer]'), 1800); await shot('from-the-last-try');
  ok('the answer in the picture leads to the prototype', await p.evaluate(() => { const r = document.querySelector('#use').getBoundingClientRect(); return r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5; }));
  /* further down: an order of the count opens the program alone in the window */
  await p.evaluate(() => document.querySelector('#who').scrollIntoView()); await p.waitForTimeout(700);
  await press(p.locator('#who .g-who-ask button').first(), 3200); await press(p.locator('#who .g-who-rows > li > button').first(), 900); await shot('who');
  const view = p.locator('#who .g-who-says .k-link').first();
  if (await view.count()) { await press(view, 1800); ok('"View this order in the program" opens the program alone', p.url().endsWith('/run/grey-button'), p.url()); await shot('program'); ok('with that order', (await p.textContent('#main')).includes('40016')); } else ok('the link to the program is there', false);
} catch (e) { console.log(String(e).slice(0, 500)); bad++; } finally { await b.close(); }
if (err.length) console.log('ERRORS\n' + [...new Set(err)].slice(0, 6).join('\n'));
spawnSync('python', ['tools/contact.py', out, phone ? 4 : 3, phone ? 390 : 720, ...files], { stdio: 'inherit' }); console.log(bad ? `${bad} wrong` : 'all good');
