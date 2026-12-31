import { plan } from './plans';
/* the plans of the last drawing, computed beside the page */
self.onmessage = (e: MessageEvent<number>) => { (self as unknown as Worker).postMessage([e.data, plan(e.data)]); };
