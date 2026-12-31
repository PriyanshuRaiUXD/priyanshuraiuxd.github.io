/* The words of every page as plain HTML, for whoever does not run JavaScript:
   the crawlers of ChatGPT, Claude and Perplexity, and a visitor whose script is
   blocked. The app takes its place as soon as it starts.

   One rule: only sentences that a visitor also reads on the page, word for
   word. Text for crawlers alone is forbidden by Google (spam policies, hidden
   text), and it would be dishonest. tools/plain-check.mjs compares both.
   Whoever changes words on a page changes them here, and the date with them. */
import { runnerImport } from 'vite';
import { fileURLToPath } from 'node:url';

/* the name of a project on the CV, with its page if it has one on the site */
const NAME = { zeiss: 'ENT viewer', 'grey-button': 'Grey button' };
const load = async (f) => (await runnerImport(fileURLToPath(new URL(`../src/${f}`, import.meta.url)), { configFile: false, logLevel: 'error' })).module;
const cv = await load('data/cv.ts'), me = await load('data/profile.ts'), { CV_PROJECTS, DEGREE, LOOKING } = await load('me/words.ts');

export const SITE = 'https://www.priyanshuux.com';
const P = me.PROFILE, esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'), mail = `<a href="mailto:${P.email}">${P.email}</a>`, linkedin = `<a href="${P.linkedin}">LinkedIn</a>`;
const span = (p) => (/–\s*$/.test(p) ? `${p} today` : p);
const job = (j) => `<li><h3>${esc((DEGREE[j.role.en] ?? j.role).en)}</h3><p>${span(j.period)}</p><p>${esc(j.org.en)}</p>${j.points.length ? `<ul>${j.points.map((p) => `<li>${esc(p.en)}</li>`).join('')}</ul>` : ''}</li>`;

/** path: when the words last changed, what kind of thing the page is, and the words */
export const PLAIN = {
  '/': { changed: '2026-12-31', body: `
<h1>Priyanshu Rai, UX designer</h1>
<p>I find the question people get stuck on, and design the screen that answers it.</p>
<p>UX intern at ZEISS, 2024. Finishing a master’s in Siegen. ${esc(P.availability.en)}.</p>
<h2><a href="/case/zeiss">Which of 320 pictures is this?</a></h2>
<p>A viewer for ear doctors: one control moves the picture and the mark on the chart together.</p>
<p>UX internship at ZEISS, 2024</p>
<h2><a href="/case/grey-button">Why is this button grey?</a></h2>
<p>The door is fixed. The bill can’t go out, and the screen doesn’t say why.</p>
<p>Own project, 2026</p>
<p>${esc(me.THESIS)}</p>
<h2>So who is asking?</h2>
<p>In 2023 I was the user myself. I had just moved from Pune to Siegen and had to find my way through German paperwork myself. When something stops you and doesn’t say why, you remember it.</p>
<h2>Behind every project is one question. What’s yours?</h2>
<p>What do people at your company keep asking?</p>` },
  '/about': { changed: '2026-12-31', body: `
<h1>I moved from Pune to Siegen to study how people use software.</h1>
<p>I’m Priyanshu Rai, a UX designer for complex software. I have been in Germany since 2023.</p>
<dl>
<dt>Looking for</dt><dd>${esc(LOOKING.en)}</dd>
<dt>Now</dt><dd>Master’s in Human-Computer Interaction, Universität Siegen. Thesis until June 2027.</dd>
<dt>Before</dt><dd>UX design intern at ZEISS Medical Technology in Munich, 2024: an ear exam viewer and a livestream platform for microscopes. Computer science in Pune.</dd>
<dt>Languages</dt><dd>English C2, Hindi native, German A1 and learning.</dd>
</dl>
<h2>First I learned how software is built.</h2>
<p>I studied computer science in Pune. While I was still a student I began to work as a freelance UX designer. Later I led a design team, and I worked in support for CRM software.</p>
<h2>6,735 kilometres later</h2>
<p>In 2023 I flew to Germany. In October I began a master’s in Human-Computer Interaction, the study of how people and software get along.</p>
<h2>In Siegen I was the user myself.</h2>
<p>I had just moved, and had to find my way through German paperwork myself. Look at a house in Siegen long enough, and even that is a form.</p>
<h2>Then 320 pictures of one ear.</h2>
<p>Munich, 2024: six months as a UX intern at ZEISS. In my design one control moves the picture and the mark on the chart together. I built six prototypes, each followed by interviews with doctors. <a href="/case/zeiss">See the ENT viewer</a></p>
<h2>Then back to Siegen.</h2>
<p>${esc(me.THESIS)}</p>
<h2>What I can do for your team</h2>
<h3>The experts need everything on one screen.</h3>
<p>I find out what belongs together and join it. One control moves 320 pictures and the mark on the chart.</p>
<h3>People ring IT, because a button is grey and nothing says why.</h3>
<p>I let the button say what is missing, where, and who can do it.</p>
<h3>We only believe it when it runs.</h3>
<p>Six prototypes in six months at ZEISS, the first one on paper. And the grey button runs: press it.</p>
<h2>What I would ask in my first week with you</h2>
<ul><li>Which screen do you have to explain every time?</li><li>Can I watch somebody use it before I touch it?</li><li>What did people do before this existed?</li><li>How would we notice that I’m wrong?</li><li>Who has never been asked?</li><li>What would you throw out if nobody was looking?</li></ul>` },
  '/cv': { changed: '2026-12-31', body: `
<h1>${P.name}</h1>
<p>UX Designer</p>
<p>Siegen, Germany</p>
<p><a href="${cv.CV_PDF.en}">Download as PDF</a></p>
<p><a href="/cv?lang=de" hreflang="de">Deutsch</a></p>
<p>${esc(cv.CV_PROFILE.en)}</p>
<h2>Looking for</h2>
<p>${esc(LOOKING.en)}</p>
<h2>Languages</h2>
<ul>${me.LANGUAGES.map((l) => `<li>${esc(l.en)}</li>`).join('')}</ul>
<h2>Experience</h2>
<ol>${cv.CV_JOBS.map(job).join('')}</ol>
<h2>Education</h2>
<ol>${cv.CV_EDUCATION.map(job).join('')}</ol>
<h2>Projects</h2>
<ol>${Object.entries(CV_PROJECTS).filter(([, c]) => c.cv).map(([slug, c]) => `<li><h3>${NAME[slug] ? `<a href="/case/${slug}">${esc(c.name?.en ?? NAME[slug])}</a>` : esc(c.name.en)}</h3><p>${esc(c.kind.en)}</p><p>${esc(c.text.en)}</p></li>`).join('')}</ol>
<h2>Skills</h2>
<dl>${cv.CV_SKILLS.map((s) => `<dt>${esc(s.k.en)}</dt><dd>${esc(s.v.en)}</dd>`).join('')}</dl>` },
  '/case/zeiss': { changed: '2026-12-31', body: `
<h1>Which of 320 pictures is this?</h1>
<p>UX internship at ZEISS, 2024</p>
<p>I designed a viewer for ear doctors. They matched 320 pictures and two charts by eye. In it, one control moves both together.</p>
<p>The sound changed. The picture didn’t. The device already had this control. One picture for each sound, 320 in all. So I tied every picture to its sound.</p>
<p>What I added is the link: one control moves the picture and the mark on the chart together. It belongs in the viewer, where doctors read the exam. This is my sixth prototype. Doctors were asked each time.</p>
<p>There is fluid behind this eardrum. It hardly moves at any sound, so the line drops.</p>
<h2>It began as boxes on paper.</h2>
<p>Four boxes in the same pencil line. Nothing says where to look first.</p>
<h2>Then the charts first.</h2>
<p>The picture shrinks to a stamp. In this rebuild all four already follow the sound.</p>
<h2>Then the picture first.</h2>
<p>The charts are now too small for their numbers.</p>
<h2>Version 6 shows one ear at a time.</h2>
<p>And it opens on the picture, though I remember doctors saying they mostly read the charts. Version 7 is one chart with both ears in it. It is my own later step, from 2026, and was never at ZEISS.</p>
<h2>Is version 7 better? Nobody has measured it.</h2>
<p>At ZEISS I built six prototypes in six months, with six internal test rounds and interviews with doctors. I have no number for speed or mistakes from any of them.</p>` },
  '/case/grey-button': { changed: '2026-12-31', body: `
<h1>The door is fixed. Send the bill.</h1>
<p>Own project, 2026</p>
<p>You work in the office. The customer owes 1,840 euros.</p>
<h2>Why is this button grey?</h2>
<p>The reason lay on two other desks. Order 40017 waited for two colleagues.</p>
<p>90 public cases of a blocked button: in 44, somebody else had to act. From forums and help pages of 12 programs, December 2026. 43 cases come from one forum, and many who ask there are administrators themselves. So the direction counts, not the exact number.</p>
<h2>Five ways, tried on one order.</h2>
<p>Reasoned through on one order. No clerk has used them yet.</p>
<ol>
<li>Hide it. Now the clerk knows: Nothing. She still has to ask: Where is the button?</li>
<li>Error. Now the clerk knows: That something is missing. She still has to ask: Which step?</li>
<li>Hint. Now the clerk knows: The first reason. She still has to ask: Whose is it? And is that all?</li>
<li>List. Now the clerk knows: Both reasons. She still has to ask: Who can do that?</li>
<li>What, where, who. Now the clerk knows: Everything. She still has to ask: nothing.</li>
</ol>
<h2>So the button says it.</h2>
<p>It stays grey, because blue would promise that the bill goes out now. The price: nobody expects grey to answer. So it says “2 open”.</p>
<p>The count came after the first drawing. It showed that order 40017 is the rare case. So the button got four more answers.</p>
<h2>Nobody who writes bills has used it yet.</h2>
<p>My own project, no firm asked for it. Next I would watch five clerks, and count two things in one firm for one month: the days between finished work and the bill, and the calls to IT about grey buttons. If neither number moves, it was not worth building.</p>
<p>In a form I would not use it. There the button always works, and a press jumps to the field that is missing.</p>
<p>All orders, names and numbers in the program are invented.</p>` },
  '/run/grey-button': { changed: '2026-12-31', body: `
<h1>Why is this button grey?</h1>
<p>12 orders, work finished. 7 not billed yet, 52,140.00 EUR.</p>
<p>Order 40017. Replace door drive, main entrance.</p>` },
};

const nav = `<p><a href="/">Priyanshu Rai, UX designer</a></p><nav><a href="/">Work</a> <a href="/about">About</a> <a href="/cv">CV</a> <a href="/about#write">Contact</a></nav>`;
/** what stands in the file before the app starts. A page without words of its own (hidden, or 404) gets the way to the others */
export const plain = (path) => { const w = PLAIN[path]; return `<div class="plain">${nav}${w ? `<main>${w.body.trim()}</main>` : ''}<footer><p>${mail} · ${linkedin} · <a href="${cv.CV_PDF.en}">CV as PDF</a></p></footer></div>`; };

/* The card for machines (schema.org): who this is and what the page shows. Only facts that stand on the site. */
const ME = { '@type': 'Person', '@id': `${SITE}/#me`, name: P.name, givenName: 'Priyanshu', familyName: 'Rai', jobTitle: 'UX designer', description: 'UX designer for complex software. Master’s student in Human-Computer Interaction at Universität Siegen. UX design intern at ZEISS Medical Technology in Munich, 2024.', url: `${SITE}/`, email: `mailto:${P.email}`, sameAs: [P.linkedin], address: { '@type': 'PostalAddress', addressLocality: 'Siegen', addressCountry: 'DE' }, affiliation: { '@type': 'CollegeOrUniversity', name: 'Universität Siegen' }, knowsLanguage: ['en', 'hi', 'de'], knowsAbout: ['UX design', 'UX research', 'Interaction design', 'Information architecture', 'Prototyping', 'Human-AI interaction'] };
const WEB = { '@type': 'WebSite', '@id': `${SITE}/#site`, url: `${SITE}/`, name: P.name, alternateName: ['Priyanshu Rai UX', 'priyanshuux.com'], inLanguage: 'en', author: { '@id': `${SITE}/#me` } };
export const card = (path, title, line, picture) => {
  const url = `${SITE}${path}`, slug = /^\/case\/(.+)$/.exec(path)?.[1], w = PLAIN[path]; if (!w) return '';
  const it = path === '/' ? [WEB, ME] : path === '/about' || path === '/cv' ? [{ '@type': 'ProfilePage', '@id': url, url, name: title, dateModified: w.changed, mainEntity: ME, isPartOf: { '@id': `${SITE}/#site` } }]
    : slug ? [{ '@type': 'CreativeWork', '@id': url, url, name: title, abstract: line, image: picture, genre: 'UX case study', dateCreated: slug === 'zeiss' ? '2024' : '2026', dateModified: w.changed, inLanguage: 'en', author: ME, isPartOf: { '@id': `${SITE}/#site` } }, { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: P.name, item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: title }] }] : [];
  return it.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': it }).replace(/</g, '\\u003c')}</script>` : '';
};
