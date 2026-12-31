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
const NAME = { zeiss: 'Ear viewer', 'grey-button': 'Grey button' };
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
<p>I make difficult software easy to use.</p>
<p>I spent six months at ZEISS on a screen for ear doctors. Now I finish my master’s in Siegen. I’m looking for a UX role in Germany: up to 20 hours a week now, full-time from June 2027.</p>
<h2><a href="/case/zeiss">One slider for 320 pictures</a></h2>
<p>Ear doctors matched 320 pictures and two charts by eye. In my design one slider moves them together.</p>
<p>UX internship at ZEISS, 2024</p>
<h2><a href="/case/grey-button">A button that says why</a></h2>
<p>The button is grey and nobody says why. Mine says what is missing and who can do it.</p>
<p>My own project, 2026</p>
<p>${esc(me.THESIS)}</p>
<h2>Who I am</h2>
<p>In 2023 I was the user myself. I had just moved from Pune to Siegen and had to find my way through German paperwork myself. When something stops you and doesn’t say why, you remember it.</p>
<h2>Write to me.</h2>
<p>Ask me anything, or tell me about a job.</p>` },
  '/about': { changed: '2026-12-31', body: `
<h1>I moved from Pune to Siegen to study how people use software.</h1>
<p>I’m Priyanshu Rai, a UX designer for complex software. I have been in Germany since 2023.</p>
<dl>
<dt>Looking for</dt><dd>${esc(LOOKING.en)}</dd>
<dt>Now</dt><dd>Master’s in Human-Computer Interaction, Universität Siegen. Thesis until June 2027.</dd>
<dt>Before</dt><dd>UX design intern at ZEISS Medical Technology in Munich, 2024: a screen for ear doctors and a livestream platform for microscopes. Computer science in Pune.</dd>
<dt>Languages</dt><dd>English C2, Hindi native, German A1 and learning.</dd>
</dl>
<h2>First I learned how software is built.</h2>
<p>I studied computer science in Pune. While I was still a student I began to work as a freelance UX designer. Later I led a design team, and I worked in support for CRM software.</p>
<h2>6,735 kilometres later</h2>
<p>In 2023 I flew to Germany. In October I began a master’s in Human-Computer Interaction, the study of how people and software get along.</p>
<h2>In Siegen I was the user myself.</h2>
<p>I had just moved, and had to find my way through German paperwork myself. Look at a house in Siegen long enough, and even that is a form.</p>
<h2>Then 320 pictures of one ear.</h2>
<p>Munich, 2024: six months as a UX intern at ZEISS. In my design one slider moves the picture and the mark on the chart together. I built six versions, and doctors were interviewed after each one. <a href="/case/zeiss">See the ear viewer</a></p>
<h2>Then back to Siegen.</h2>
<p>${esc(me.THESIS)}</p>
<h2>What I can do for your team</h2>
<h3>The experts need everything on one screen.</h3>
<p>I find out what belongs together and join it. One slider moves 320 pictures and the mark on the chart.</p>
<h3>People ring IT, because a button is grey and nothing says why.</h3>
<p>I let the button say what is missing, where, and who can do it.</p>
<h3>We only believe it when it runs.</h3>
<p>Six versions in six months at ZEISS, the first one on paper. And the grey button runs: press it.</p>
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
<h1>One slider for 320 pictures</h1>
<p>UX internship at ZEISS, 2024</p>
<p>An ear exam plays 320 sounds and takes a picture for each. Doctors matched them to two charts by eye.</p>
<p>The sound changes. The picture does not. The machine already had this slider. But the 320 pictures did not follow it.</p>
<p>That is my part: I tied them together. One slider now moves the picture and the mark on the chart.</p>
<p>A doctor needs four things at once. My screen shows them together.</p>
<h2>In short</h2>
<dl>
<dt>The problem</dt><dd>An ear exam plays 320 sounds and takes a picture for each. Doctors matched them to two charts by eye.</dd>
<dt>For whom</dt><dd>Ear doctors. I was a UX intern at ZEISS for six months.</dd>
<dt>What I made</dt><dd>One slider that moves the picture and the mark on the chart together.</dd>
<dt>Does it help?</dt><dd>Nobody has measured it. Doctors were asked after each of the six versions at ZEISS.</dd>
</dl>
<h2>Doctors mostly read the charts.</h2>
<p>That is what I remember from the interviews. I have no recording and no number. But my screen shows the picture largest. So in 2026 I made a seventh version: one large chart.</p>
<h2>Version 1: four boxes on paper.</h2>
<p>All look the same. Where do you look first?</p>
<h2>Version 2: I made the charts big.</h2>
<p>Now the picture is too small.</p>
<h2>Version 3: I made the picture big.</h2>
<p>Now the charts are too small to read. What would you do?</p>
<h2>Version 4: I put the charts behind tabs.</h2>
<p>Now you see only one chart at a time.</p>
<h2>Version 5: I put all four on one long page.</h2>
<p>Now two of them are hidden below.</p>
<h2>Version 6: all four stay in view.</h2>
<p>Press a small one and it grows. But you see only one ear at a time.</p>
<h2>Version 7: both ears in one chart.</h2>
<p>Made in 2026, after the internship. It was never at ZEISS. Try it with a new patient.</p>
<h2>Does it help? Nobody has measured it.</h2>
<p>Doctors were asked after each of the six versions at ZEISS. But I have no number for time or mistakes.</p>` },
  '/case/grey-button': { changed: '2026-12-31', body: `
<h1>You want to send this bill.</h1>
<p>A button that says why. My own project, 2026</p>
<p>You work in an office. The job is done, and the customer owes 1,840 euros.</p>
<p>The button is grey. Nobody says why.</p>
<h2>Two other people have to finish first.</h2>
<p>The program knew both and said nothing.</p>
<h2>In short</h2>
<dl>
<dt>The problem</dt><dd>A button is grey. You can’t press it, and nobody says why.</dd>
<dt>For whom</dt><dd>People in an office who send bills. It is my own project, no firm asked for it.</dd>
<dt>What I made</dt><dd>A button that says what is missing, where, and who can do it.</dd>
<dt>Does it help?</dt><dd>Nobody knows yet. It runs, but nobody who writes bills has used it.</dd>
</dl>
<h2>Who can unblock it?</h2>
<p>I have not asked people in offices yet. These are 90 cases of a blocked button, from public forums and help pages. In 44 of 90 cases somebody else had to act.</p>
<p>This changed my design. At first my button could only name a colleague. Now it has an answer for each of these five.</p>
<p>From 12 programs, December 2026. 43 cases come from one forum, and many who ask there are administrators themselves. So the exact numbers can be off.</p>
<h2>I tried five ways on the same bill.</h2>
<ol>
<li>Hide it. Now you know: nothing. You still ask: Where is the button?</li>
<li>Error. Now you know: something is missing. You still ask: What is missing?</li>
<li>Hint. Now you know: one reason. You still ask: Is that all?</li>
<li>List. Now you know: both reasons. You still ask: Who can do it?</li>
<li>Say who can do it. Now you know: everything. You still ask: nothing.</li>
</ol>
<p>Thought through on one bill. Nobody who writes bills has tried them yet.</p>
<h2>Now the button says why. Press it.</h2>
<p>It stays grey, because the bill can’t go out yet. “2 open” means: two things are missing.</p>
<h2>Does it help? Nobody knows yet.</h2>
<p>Nobody who writes bills has used it. Next I would watch five of them. Then I would count two things in one firm for one month: the days until a bill goes out, and the calls to IT about grey buttons. If neither gets better, it was not worth building.</p>
<p>In a form I would do it differently: there the button always works, and a press jumps to the empty field.</p>
<p>All orders, names and numbers in the program are invented.</p>` },
  '/run/grey-button': { changed: '2026-12-31', body: `
<h1>A button that says why. The program</h1>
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
