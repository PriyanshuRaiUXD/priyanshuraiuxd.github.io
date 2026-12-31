import { chain, lying } from './drum';
import { engrave } from './engraving';
/* the lines of the eardrum, computed beside the page. The large one of the first window (it has a cut) also turns onto its side */
self.onmessage = (e: MessageEvent<[number, number]>) => { const [q, cut] = e.data, runs = engrave(q, cut), k = chain(runs), l = cut ? lying(runs) : null; (self as unknown as Worker).postMessage([runs, k, l], l ? [k.d.buffer, l.d.buffer] : [k.d.buffer]); };
