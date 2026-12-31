import { useEffect, useState } from 'react';
import { Try } from '../figma/Try';
import { Case, Next, Short } from '../kit';
import { Loop } from '../loop';
import { CUT, FINE } from './stage';
import { Glance } from './Glance';
import { Measure } from './Measure';
import { Said } from './Said';
import { Seven } from './Seven';
import { fresh } from './tone';
import { Turn } from './Turn';
import { Versions } from './Versions';
import { warm } from './ear';
import './zeiss.css';

/* The short way: turn the sound, see what it became, press the other ear, the whole in four lines,
   what doctors said, the six versions and what one sees is wrong with each, the seventh to try, and what
   nobody has measured. What goes deeper hangs on the golden line as three loops and is fetched when it is near. */
const hearing = () => import('./deep/Hearing'), unknown = () => import('./deep/Unknown'), hangs = () => import('./deep/Hangs');

export default function Ent() {
  useState(fresh);
  /* first the large eardrum of the first window, then the smaller ones further down, one after the other, beside the page */
  useEffect(() => { void (async () => { await warm(FINE, CUT); for (const q of [0.7, 0.8, 1.2]) await warm(q); })(); }, []);
  return (
    <Case slug="zeiss" to="#2b2723">
      <Turn />
      <Short rows={{
        problem: 'An ear exam plays 320 sounds and takes a picture for each. Doctors matched them to two charts by eye.',
        who: 'Ear doctors. I was a UX intern at ZEISS for six months.',
        made: 'One slider that moves the picture and the mark on the chart together.',
        helps: 'Nobody has measured it. Doctors were asked after each of the six versions at ZEISS.',
      }} />
      <Loop id="hear" ask="How does an ear hear?" time="80 seconds" load={hearing} parts={['hear', 'pictures']} />
      <Said />
      <Glance />
      <Versions />
      <Seven />
      <Measure />
      <Loop id="unknown" ask="How could we measure it?" time="40 seconds" load={unknown} parts={['unknown']} />
      <Loop id="hangs" ask="Where would a doctor use it?" time="30 seconds" load={hangs} parts={['so-what']} />
      <Try slug="zeiss" title="All versions, to click through." alt="Version 1 of the viewer: the four views as boxes beside each other." tasks={[]} />
      <Next after="zeiss" />
    </Case>
  );
}
