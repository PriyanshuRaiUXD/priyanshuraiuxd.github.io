import { useId } from 'react';
import { Ink } from '../../ui/ink';
import './mini.css';
/* The thumb lies in front of the key: this is everything but the thumb. All numbers come from draw/step4/final/things.py (mini) */
const NOT_THUMB = 'M0 0H240V240H0ZM200.6 72.7L186.4 81.4L181.7 86.1L180.4 89.4L170.4 87.7L161.6 87.1L147.2 84.0L138.7 79.4L126.4 75.7L117.8 75.1L103.2 70.6L93.7 63.2L91.7 59.0L91.7 55.2L92.8 52.4L94.8 50.1L99.2 48.0L111.6 48.8L121.6 53.1L127.2 54.8L129.0 52.8L135.6 52.2L146.4 58.8L150.7 60.0L156.1 60.2L162.1 62.2L164.1 62.2L165.8 61.4L169.6 58.0L178.1 62.0L190.1 62.6L196.1 67.1Z', KEY = 'M94.5 63.1L94.5 141.9L45.1 141.9L45.1 131.3L81.9 131.3L81.9 102.7L45.1 102.7L45.1 92.1L81.9 92.1L81.9 63.1Z';
/** the small drawing on the first screen and on the map, 240 x 240, standing on the line: a hand pushes the spare key into the switch of the door */
export function Mini({ done = true }: { done?: boolean }) {
  const id = useId();
  return (
    <div className="s4-mini" data-done={done ? '' : undefined}>
      <Ink src="/board/plates/step4-mini.json" alt="" on={done} ms={1300} />
      <svg viewBox="0 0 240 240" aria-hidden="true"><clipPath id={id}><path d={NOT_THUMB} clipRule="evenodd" /></clipPath><g clipPath={`url(#${id})`} strokeLinejoin="round">
        <circle cx="88.2" cy="49.4" r="13.5" fill="none" stroke="#171A14" strokeWidth="11.6" /><path d={KEY} fill="#F4B81C" stroke="#171A14" strokeWidth="1.8" /><circle cx="88.2" cy="49.4" r="13.5" fill="none" stroke="#F4B81C" strokeWidth="8.0" />
      </g></svg>
    </div>
  );
}
