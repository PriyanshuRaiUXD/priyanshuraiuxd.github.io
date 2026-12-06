/* After `vite build`: give every route its own index.html, so a shared link
   or a reload on GitHub Pages lands on a real file (status 200) with its own
   title and canonical address, and write 404.html for everything else.
   The app itself is the same in each copy; the router reads the path.

   The slugs and names repeat src/data/projects.ts. Add a project there and here. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const SITE = 'https://www.priyanshuux.com';
const ME = 'Priyanshu Rai';
const html = readFileSync(join(dist, 'index.html'), 'utf8');

const PROJECTS = [
  ['zeiss', 'ENT Viewer', 'One drag moves the image, the frequency and the chart. Six prototypes at ZEISS Medical Technology.'],
  ['studigo', 'StudiGo', 'Research with international students on German paperwork: a survey of fifty, five interviews, a concept test.'],
  ['aitrust', 'AI Trust Study', 'A study design that logs what people do with an AI answer. A proposal; it has not been run.'],
  ['nexuspm', 'Nexus PM', 'A concept for a project tool that forecasts risk and shows its reasons, with a coded prototype.'],
  ['shoppio', 'Shoppio', 'A mobile furniture shop that opens on collections. Figma prototype from browsing to order.'],
  ['wellnexus', 'WellNexus', 'A health app structured around the visit: before, during and after. Figma prototype.'],
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const page = (path, title, description) => html
  .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
  .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(description)}$2`)
  .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${SITE}${path}$2`)
  .replace(/(<link rel="alternate" hreflang="en" href=")[^"]*(")/, `$1${SITE}${path}?lang=en$2`)
  .replace(/(<link rel="alternate" hreflang="de" href=")[^"]*(")/, `$1${SITE}${path}?lang=de$2`)
  .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
  .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(description)}$2`)
  .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${SITE}${path}$2`);

const routes = [
  ['/about', `About · ${ME}`, `${ME}, UX designer: from Pune to Siegen and Munich, in six short chapters.`],
  ['/cv', `CV · ${ME}`, `Curriculum vitae of ${ME}, UX Designer. M.Sc. Human-Computer Interaction, Universität Siegen.`],
  ...PROJECTS.flatMap(([slug, name, line]) => [
    [`/case/${slug}`, `${name} · ${ME}`, line],
    [`/case/${slug}/full`, `${name}, the full reconstruction · ${ME}`, `Every prototype and artefact of ${name}. ${line}`],
  ]),
];

for (const [path, title, description] of routes) {
  const dir = join(dist, ...path.split('/').filter(Boolean));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), page(path, title, description));
}
writeFileSync(join(dist, '404.html'), html.replace('<head>', '<head>\n    <meta name="robots" content="noindex" />'));
console.log(`postbuild: ${routes.length} route pages and 404.html written`);
