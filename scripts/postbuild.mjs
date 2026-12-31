/* After `vite build`: give every route its own index.html, so a shared link
   or a reload on GitHub Pages lands on a real file (status 200) with its own
   title and canonical address, and write 404.html for everything else.
   The app itself is the same in each copy; the router reads the path.

   Projects come from src/board/core/worlds.ts. One that is `hidden` there
   stands nowhere on the site and in no list, but a link somebody already has
   still opens it: it gets its page too, with `noindex`.
   Every page also names the files its first screen needs, so the browser asks
   for all of them at once instead of finding them one after the other. */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { card, PLAIN, plain } from './plain.mjs';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const SITE = 'https://www.priyanshuux.com';
const ME = 'Priyanshu Rai';
const html = readFileSync(join(dist, 'index.html'), 'utf8');

/* the rebuilt projects: read from the only list there is */
const list = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'board', 'core', 'worlds.ts'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''), named = [...list.matchAll(/\bslug: '([^']+)'/g)].map((m) => m[1]);
const worlds = [...list.matchAll(/\{\s*id: '([^']+)'[\s\S]*?\n  \},/g)].map(([block]) => {
  const get = (k) => new RegExp(`${k}: (['"])((?:(?!\\1).)*)\\1`).exec(block)?.[2]; return { slug: get('slug'), name: get('name'), question: get('question'), proof: get('proof'), ready: /ready: true/.test(block), hidden: /hidden: true/.test(block) };
}).filter((w) => w.ready && w.slug);
if (!worlds.length) throw new Error('postbuild: no project found in worlds.ts');
const PROJECTS = worlds.map((w) => [w.slug, w.name, `${w.question.replace(/([^.?!])$/, '$1.')} ${w.proof}`]), HIDDEN = new Set(worlds.filter((w) => w.hidden).map((w) => `/case/${w.slug}`));
/* programs that run alone in the window: /run/<slug>, with the file that shows them */
const RUNS = [['grey-button', 'src/cases/grey-button/app/Full.tsx', 'The program of this project, alone in the window: a blocked button that says what is missing, where, and who can do it. It runs in the browser, with example data.']].map(([slug, file, line]) => ({ path: `/run/${slug}`, file, title: worlds.find((w) => w.slug === slug).question, line }));
/* addresses that people may have: they get the page that took their place, and search engines are told which one counts */
const MOVED = [['/case/aitrust', '/case/foureyes'], ...PROJECTS.map(([slug]) => [`/case/${slug}/full`, `/case/${slug}`])].filter(([, to]) => PROJECTS.some(([slug]) => to === `/case/${slug}`));

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
/* the preview picture of a page: public/og/<name>.png, made by tools/og.mjs. Without one the picture of the site stays */
const picture = (path) => { const parts = path.split('/').filter(Boolean), name = HIDDEN.has(path) ? 'home' : parts[parts.length - 1]; return existsSync(join(dist, 'og', `${name}.png`)) ? name : 'home'; };
const page = (path, title, description) => html
  .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>${HIDDEN.has(path) ? '\n    <meta name="robots" content="noindex" />' : ''}`)
  .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(description)}$2`)
  /* only the CV has a German version */
  .replace(/(<link rel="canonical" href=")[^"]*(" \/>)/, `$1${SITE}${path}$2${path === '/cv' ? ['en', 'de'].map((l) => `\n    <link rel="alternate" hreflang="${l}" href="${SITE}${path}${l === 'de' ? '?lang=de' : ''}" />`).join('') : ''}`)
  .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
  .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(description)}$2`)
  .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${SITE}${path}$2`)
  .replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${SITE}/og/${picture(path)}.png$2`)
  .replace(/(<meta property="og:image:alt" content=")[^"]*(")/, `$1${esc(picture(path) === 'home' ? 'The first screen of the portfolio' : `The first screen of the page: ${title}`)}$2`);

const routes = [
  ['/about', `About ${ME}, UX designer in Siegen, Germany`, `From Pune to Siegen and Munich in one drawing: what ${ME} can do for a team, and what is still open.`],
  ['/cv', `CV of ${ME}, UX designer`, `Curriculum vitae of ${ME}, UX designer. Master’s student in Human-Computer Interaction, Universität Siegen.`],
  ...PROJECTS.map(([slug, name, line]) => [`/case/${slug}`, `${name}, UX case study · ${ME}`, line]),
  ...RUNS.map((r) => [r.path, `${r.title} · ${ME}`, r.line]),
];

/* ── what the first screen of a page needs ── */
const src = join(dirname(fileURLToPath(import.meta.url)), '..', 'src'), book = JSON.parse(readFileSync(join(dist, '.vite', 'manifest.json'), 'utf8')), base = /(?:src|href)="([^"]*)assets\//.exec(html)?.[1] ?? '/';
/** a source file with everything it imports, as addresses. What the page itself already names is left out */
const files = (...from) => { const seen = new Set(), out = []; const walk = (k) => { const e = book[k]; if (!e) throw new Error(`postbuild: ${k} is not in the build`); if (seen.has(k)) return; seen.add(k); [...(e.css ?? []), e.file].forEach((f) => { if (!html.includes(f) && !out.includes(base + f)) out.push(base + f); }); (e.imports ?? []).forEach(walk); }; from.forEach(walk); return out; };
/** the same question as in src/phone/when.ts: who gets the strip */
const ASK = /const ASK = '([^']+)'/.exec(readFileSync(join(src, 'phone', 'when.ts'), 'utf8'))?.[1]; if (!ASK) throw new Error('postbuild: no ASK in when.ts');
const font = (f) => `<link rel="preload" href="${f}" as="font" type="font/woff2" crossorigin />`, FONTS = font('/board/fonts/serif-display.woff2') + font(`${base}assets/${readdirSync(join(dist, 'assets')).find((f) => /^hanken-grotesk-latin-wght-normal/.test(f))}`);
const ahead = (path) => {
  const slug = /^\/case\/([^/]+)$/.exec(path)?.[1], inside = slug && worlds.some((w) => w.slug === slug) ? [`src/cases/${slug}/index.tsx`] : null; let wide, slim;
  if (path === '/' || inside) { wide = files('src/board/Host.tsx', 'src/board/Desk.tsx', ...(inside ?? [])); slim = files('src/board/Host.tsx', 'src/phone/Phone.tsx', ...(inside ?? [])); } else if (path === '/about') wide = slim = files('src/me/About.tsx'); else if (path === '/cv') wide = slim = files('src/me/Cv.tsx'); else { const run = RUNS.find((r) => r.path === path); if (!run) return ''; wide = slim = files(run.file); }
  const both = wide.filter((f) => slim.includes(f)), only = (l) => l.filter((f) => !both.includes(f));
  return `${FONTS}\n    <script>(function(d){${JSON.stringify(both)}.concat(matchMedia(${JSON.stringify(ASK)}).matches?${JSON.stringify(only(slim))}:${JSON.stringify(only(wide))}).forEach(function(f){var e=d.createElement("link");if(/css$/.test(f)){e.rel="preload";e.as="style"}else e.rel="modulepreload";e.crossOrigin="";e.href=f;d.head.appendChild(e)})})(document)</script>`;
};
/** the words of the page in the page itself, and its card for machines */
const say = (path, h) => { const get = (r) => r.exec(h)?.[1] ?? '', c = HIDDEN.has(path) ? '' : card(path, get(/<title>([^<]*)</).replace(/&amp;/g, '&'), get(/name="description" content="([^"]*)"/).replace(/&quot;/g, '"').replace(/&amp;/g, '&'), get(/og:image" content="([^"]*)"/)); return h.replace('<div id="root"></div>', () => `<div id="root">${plain(path)}</div>`).replace('</head>', () => `${c ? `  ${c}\n  ` : ''}</head>`); };
const give = (path, h) => say(path, h.replace('<meta name="theme-color"', () => `${ahead(path)}\n    <meta name="theme-color"`));
writeFileSync(join(dist, 'index.html'), give('/', html));

for (const [path, title, description] of routes) {
  const dir = join(dist, ...path.split('/').filter(Boolean));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), give(path, page(path, title, description)));
}
for (const [from, to] of MOVED) { const dir = join(dist, ...from.split('/').filter(Boolean)); mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, 'index.html'), readFileSync(join(dist, ...to.split('/').filter(Boolean), 'index.html'), 'utf8')); }
/* GitHub Pages answers /about with about.html, if there is one. Without it, it sends /cv on to /cv/, while the page and the site map say /cv: two answers to
   "which address counts?". So every page also stands as a file of its own, and its address answers directly */
for (const [path] of routes) { const at = join(dist, ...path.split('/').filter(Boolean)); writeFileSync(`${at}.html`, readFileSync(join(at, 'index.html'), 'utf8')); }
/* every project of the list has a page of its own, with its own name and words */
for (const slug of named) {
  const f = join(dist, 'case', slug, 'index.html'), w = PROJECTS.find(([s]) => s === slug), h = existsSync(f) ? readFileSync(f, 'utf8') : '';
  if (!w || !w[1] || !h.includes(`<title>${esc(`${w[1]}, UX case study · ${ME}`)}</title>`) || !h.includes(`content="${esc(w[2])}"`) || /undefined/.test(w[2])) throw new Error(`postbuild: ${slug} stands in worlds.ts but has no page of its own`);
}
/* what a search engine may know: never a hidden project */
for (const [path] of routes) if (!HIDDEN.has(path) && !PLAIN[path]) throw new Error(`postbuild: ${path} has no words in scripts/plain.mjs`);
const open = ['/', ...routes.map(([path]) => path).filter((path) => !HIDDEN.has(path))];
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${open.map((path) => `  <url><loc>${SITE}${path}</loc><lastmod>${PLAIN[path].changed}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(dist, '404.html'), say('/404', html).replace('<head>', '<head>\n    <meta name="robots" content="noindex" />'));
rmSync(join(dist, '.vite'), { recursive: true, force: true });
console.log(`postbuild: ${routes.length} route pages (${HIDDEN.size} of them hidden), sitemap.xml and 404.html written`);
