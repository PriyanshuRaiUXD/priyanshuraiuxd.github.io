import { lazy } from 'react';
import type { Scene, StopDef } from '../core/types';
import { WORLDS } from '../core/worlds';
import { BOX, DOT, LENGTH, on, spread, ways } from './road';
import { Hello } from './Hello';

const rest = () => import('./Rest');
const Me = lazy(() => rest().then((m) => ({ default: m.Me }))), Note = lazy(() => rest().then((m) => ({ default: m.Note })));

/** the screens after the first one arrive once the first one stands */
export const early = () => Promise.all([...WORLDS.map((w) => w.board()), rest()]);

const stops: StopDef[] = [
  { id: 'hello', name: 'Start', label: 'Priyanshu Rai, UX designer', hold: 90, ground: null, tone: 'light', View: Hello, line: 235 },
  ...WORLDS.map((w): StopDef => ({ id: w.slug, name: w.name, label: `${w.name}. ${w.question}`, hold: w.hold ?? 220, ground: w.ground, tone: w.tone, line: w.line, beats: w.beats, View: lazy(w.board) })),
  { id: 'me', name: 'About me', label: 'About me', hold: 220, ground: null, tone: 'light', line: 300, View: Me },
];
const s = spread(stops.length), pos = s.map(on), route = ways(pos);
stops.forEach((d, i) => { d.route = route[i]!; });

export const HOME: Scene = { id: 'home', title: 'Priyanshu Rai, UX designer', stops, pos, road: { on, s, length: LENGTH }, finale: { dot: DOT, box: BOX, holds: [340, 300], Note } };
