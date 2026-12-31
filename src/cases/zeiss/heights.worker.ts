import { plan } from './plans';
/* the plans of the last drawing, computed beside the page: on a phone one of them takes a quarter of a second */
self.onmessage = (e: MessageEvent<number>) => { (self as unknown as Worker).postMessage([e.data, plan(e.data)]); };
