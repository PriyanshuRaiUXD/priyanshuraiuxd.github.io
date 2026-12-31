/* THE FIVE CHAPTERS. Every project has the same five, with the same names and the same numbers, so whoever has read one knows
   the way through the next. The number stands above the headline, and the bar at the top (on the phone the row) says it again. */
const PARTS = ['The problem', 'Why it is hard', 'What I found out', 'From first to last', 'Try it'] as const;
/** the name for the bar: `data-part={part(3)}` */
export const part = (n: 1 | 2 | 3 | 4 | 5) => `${n} ${PARTS[n - 1]}`;
/** the same in the bar at the top and in the row of the phone: the number in its golden circle, then the name */
export const PartName = ({ name }: { name?: string }) => { const m = /^(\d) (.+)$/.exec(name ?? ''); return m ? <span className="c-part-n"><i>{m[1]}</i>{m[2]}</span> : <>{name}</>; };
export const Chapter = ({ n, className = '' }: { n: 1 | 2 | 3 | 4 | 5; className?: string }) => <p className={`c-part ${className}`}><i>{n}</i>{PARTS[n - 1]}</p>;
