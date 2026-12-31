import { useEffect, useState } from 'react';
import { Try } from '../figma/Try';
import { Case, Next } from '../kit';
import { Loop } from '../loop';
import { CUT, FINE } from './stage';
import { Measure } from './Measure';
import { Seven } from './Seven';
import { fresh } from './tone';
import { Turn } from './Turn';
import { Versions } from './Versions';
import { warm } from './ear';
import './zeiss.css';

/* The short way: turn the sound, see what it became, press the other ear, go
   through the six versions and what one sees is wrong with each, the seventh, and what
   nobody has measured. What goes deeper hangs on the golden line as three loops and is fetched when it is near. */
const hearing = () => import('./deep/Hearing'), unknown = () => import('./deep/Unknown'), hangs = () => import('./deep/Hangs');

export default function Ent() {
  useState(fresh);
  /* first the large eardrum of the first window, then the smaller ones further down, one after the other, beside the page */
  useEffect(() => { void (async () => { await warm(FINE, CUT); for (const q of [0.7, 0.8, 1.2]) await warm(q); })(); }, []);
  return (
    <Case slug="zeiss" to="#2b2723">
      <Turn />
      <Loop id="hear" ask="How do you photograph hearing?" time="80 seconds" load={hearing} parts={['hear', 'pictures']} />
      <Versions />
      <Seven />
      <Measure />
      <Loop id="unknown" ask="How would one measure it?" time="40 seconds" load={unknown} parts={['unknown']} />
      <Loop id="hangs" ask="Where is this screen read?" time="30 seconds" load={hangs} parts={['so-what']} />
      <Try slug="zeiss" title="All versions, to click through." alt="Version 1 of the viewer: the four views as boxes beside each other." tasks={[]} />
      <Next after="zeiss" />
    </Case>
  );
}
