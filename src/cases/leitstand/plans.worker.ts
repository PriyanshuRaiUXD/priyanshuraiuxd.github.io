import { DRAW } from './plans';
/* the four plans are computed beside the page, so that nobody feels it */
onmessage = () => { DRAW.forEach((f, i) => postMessage([i, f().d])); close(); };
