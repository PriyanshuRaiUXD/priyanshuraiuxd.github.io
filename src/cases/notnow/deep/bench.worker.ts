import { run, type World } from '../bench';

/* Half a year of the invented bank for every message, beside the page: the
   picture never waits for the sums, on a slow computer either. */
export interface Ask { round: number; seed: number; own: Partial<World> & { line?: number } }
onmessage = (e: MessageEvent<Ask>) => { const { round, seed, own } = e.data, r = run({ seed, ...own }); postMessage({ round, seed, rows: [r.now, ...r.tries].map(slim) }); };
/** what a dot needs: his best sentence, all nine, and what it costs honest people */
const slim = (t: ReturnType<typeof run>['now']) => ({ best: t.best, euros: t.euros, people: t.people, trouble: t.lost + t.stuck, all: t.all.map((x) => [x.euros, x.people] as const) });
export type Row = ReturnType<typeof slim>;
