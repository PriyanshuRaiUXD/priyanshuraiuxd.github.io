import { plan } from './plans';
/* the plans are computed beside the page, so that no frame waits for them */
self.onmessage = (e: MessageEvent<number>) => { (self as unknown as Worker).postMessage([e.data, plan(e.data)]); };
