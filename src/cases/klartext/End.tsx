import { Heights } from '../kit';
import { HEIGHTS, setBeside } from './heights';

/* the last drawings are the largest file of this page: they arrive while the visitor reads the beginning */
let worker: Worker | null = null; const wait = new Map<number, [(d: string[]) => void, () => void]>();
setBeside((i) => new Promise((ok, no) => {
  wait.set(i, [ok, no]); if (!worker) { worker = new Worker(new URL('./heights.worker.ts', import.meta.url), { type: 'module' }); worker.onmessage = (e: MessageEvent<[number, string[]]>) => { wait.get(e.data[0])?.[0](e.data[1]); wait.delete(e.data[0]); if (!wait.size) { worker?.terminate(); worker = null; } }; worker.onerror = () => { wait.forEach((w) => w[1]()); wait.clear(); worker = null; }; }
  worker.postMessage(i);
}));
export default function End() { return <Heights steps={HEIGHTS} title="Where else does the same blade sit?" />; }
