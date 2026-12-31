import { FourEyes, GreyButton, Klartext, Leitstand, Milli, NexusPm, NotNow, Step4, StudiGo, Zeiss } from '../../brand/logos';
import { later } from './later';
import type { World } from './types';

/* The projects, in the order of the story. This is the only list: board, bar,
   map, first screen, addresses and the build script read it. What is `hidden`
   stands nowhere on the site. Its address still opens for whoever has it. */
export const EVERY: World[] = [
  {
    id: 'zeiss', slug: 'zeiss', kind: 'work', name: 'ENT viewer', Logo: Zeiss, question: 'Which of 320 pictures is this?',
    proof: 'A viewer for ear doctors: one control moves the picture and the mark on the chart together. Six prototypes in six months, each followed by interviews with doctors and an internal test.', field: 'UX internship at ZEISS, 2024',
    ground: '#12110f', ink: '#f3efe6', tone: 'dark', ready: true, hold: 320, line: 262, Mini: later(() => import('../../cases/zeiss/Mini').then((m) => m.EarMini)),
    board: () => import('../../cases/zeiss/Board'), inside: () => import('../../cases/zeiss/index'), phone: () => import('../../cases/zeiss/Phone'),
  },
  {
    id: 'grey-button', slug: 'grey-button', kind: 'concept', name: 'Grey button', Logo: GreyButton, question: 'Why is this button grey?',
    /* between the first two sentences stands a space that does not break, on purpose: so `plain` below shows both */
    proof: 'The door is fixed. The bill can’t go out, and the screen doesn’t say why. Five tries on one order, and a button that says it. Nobody who writes bills has used it yet.', field: 'Own project, 2026',
    ground: '#ECEEF2', ink: '#1B1F24', tone: 'light', ready: true, hold: 280, line: 262, Mini: later(() => import('../../cases/grey-button/Mini').then((m) => m.Mini)),
    board: () => import('../../cases/grey-button/Board'), inside: () => import('../../cases/grey-button/index'), phone: () => import('../../cases/grey-button/Phone'),
  },
  {
    id: 'studigo', slug: 'studigo', kind: 'work', name: 'StudiGo', Logo: StudiGo, question: 'New in Germany. What do I do first?',
    proof: 'An app that says which office comes first. Survey of 50, five interviews, five moderated tests in 2025. The version of 2026 has not been tested yet.', field: 'My own project, 2025–2026', hidden: true,
    ground: '#D9DCD4', ink: '#1B1D1A', tone: 'light', ready: true, hold: 260, line: 285, Mini: later(() => import('../../cases/studigo/Mini').then((m) => m.BoxMini)),
    board: () => import('../../cases/studigo/Board'), inside: () => import('../../cases/studigo/index'), phone: () => import('../../cases/studigo/Phone'),
  },
  {
    id: 'klartext', slug: 'klartext', name: 'Klartext', Logo: Klartext, question: 'Why won’t it let me send?',
    proof: 'A form that says what is wrong, in plain words. A concept from published studies and tests, not tested yet.', field: 'Concept, 2026', kind: 'concept', hidden: true,
    ground: '#FFFFFF', ink: '#14130F', tone: 'light', ready: true, hold: 280, line: 230, Mini: later(() => import('../../cases/klartext/Mini').then((m) => m.BladeMini)),
    board: () => import('../../cases/klartext/Board'), inside: () => import('../../cases/klartext/index'), phone: () => import('../../cases/klartext/Phone'),
  },
  {
    id: 'foureyes', slug: 'foureyes', kind: 'concept', name: 'Four Eyes', Logo: FourEyes, question: 'Who really looked?',
    proof: 'An AI prepares a payment, a person signs it. A concept from published studies, not tested yet.', field: 'Concept, 2026', hidden: true,
    ground: '#DDE7D9', ink: '#12382B', tone: 'light', ready: true, hold: 280, line: 259, Mini: later(() => import('../../cases/foureyes/Mini').then((m) => m.EyesMini)),
    board: () => import('../../cases/foureyes/Board'), inside: () => import('../../cases/foureyes/index'), phone: () => import('../../cases/foureyes/Phone'),
  },
  {
    id: 'leitstand', slug: 'leitstand', kind: 'concept', name: 'Leitstand', Logo: Leitstand, question: 'Forty alarms. Which one matters?',
    proof: 'A night in a chemical plant, drawn from its own readings. A concept from published studies, not tested yet.', field: 'Concept, 2026', hidden: true,
    ground: '#0E2529', ink: '#E4ECEA', tone: 'dark', ready: true, hold: 300, line: -59, Mini: later(() => import('../../cases/leitstand/Mini').then((m) => m.PlantMini)),
    board: () => import('../../cases/leitstand/Board'), inside: () => import('../../cases/leitstand/index'), phone: () => import('../../cases/leitstand/Phone'),
  },
  {
    id: 'notnow', slug: 'notnow', kind: 'concept', name: 'Not now', Logo: NotNow, question: 'How do you stop somebody paying a crook?',
    proof: 'A bank app that waits. To somebody new, its biggest button says Not now.', field: 'Own project, 2026', hidden: true,
    ground: '#F5DDCE', ink: '#1C203A', tone: 'light', ready: true, hold: 280, line: 250, Mini: later(() => import('../../cases/notnow/Mini').then((m) => m.Mini)),
    board: () => import('../../cases/notnow/Board'), inside: () => import('../../cases/notnow/index'), phone: () => import('../../cases/notnow/Phone'),
  },
  {
    id: 'nexuspm', slug: 'nexuspm', kind: 'concept', name: 'Nexus PM', Logo: NexusPm, question: 'When will the bridge be ready?',
    proof: 'Planning software that names the day a project is ready, and adds how wrong it was before. Simulated with invented people, no project lead has used it yet.', field: 'Own project, 2025–2026', hidden: true,
    ground: '#DFE4EA', ink: '#1E293B', tone: 'light', ready: true, hold: 300, line: 22, Mini: later(() => import('../../cases/nexuspm/Mini').then((m) => m.LineMini)),
    board: () => import('../../cases/nexuspm/Board'), inside: () => import('../../cases/nexuspm/index'), phone: () => import('../../cases/nexuspm/Phone'),
  },
  {
    id: 'milli', slug: 'milli', kind: 'concept', name: 'Milli', Logo: Milli, question: 'Can you pour 5 ml of fever syrup?',
    proof: 'An app that checks the dose with the pharmacy.', field: 'Own project, 2026', hidden: true,
    ground: '#111A2E', ink: '#F3EFE6', tone: 'dark', ready: true, hold: 280, line: 250, Mini: later(() => import('../../cases/milli/Mini').then((m) => m.Mini)),
    board: () => import('../../cases/milli/Board'), inside: () => import('../../cases/milli/index'), phone: () => import('../../cases/milli/Phone'),
  },
  {
    id: 'step4', slug: 'step4', kind: 'concept', name: 'Step 4', Logo: Step4, question: 'Why do people cheat the safety door?',
    proof: 'Software that lets machines complain to their maker.', field: 'Own project, 2026', hidden: true,
    ground: '#D9E2CB', ink: '#171A14', tone: 'light', ready: true, hold: 280, line: 250, Mini: later(() => import('../../cases/step4/Mini').then((m) => m.Mini)),
    board: () => import('../../cases/step4/Board'), inside: () => import('../../cases/step4/index'), phone: () => import('../../cases/step4/Phone'),
  },
];
/** what the visitor sees */
export const WORLDS = EVERY.filter((w) => !w.hidden);
/** the map (chrome.tsx) can show projects in groups with a title. Two projects need none: what a project is stands in its own line */
export const GROUPS = [{ kind: 'all', words: '', list: () => WORLDS }];
/** one plain sentence: what it is. The first of `proof`. It stands under the question on the first screen, on the strip and on the map */
export const plain = (w: World) => w.proof.split('. ')[0]!.replace(/\.?$/, '.');
export const worldOf = (slug: string | null | undefined) => EVERY.find((w) => w.slug === slug);
