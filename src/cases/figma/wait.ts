import { useCallback, useEffect, useRef, useState } from 'react';

/* Asking Figma for a prototype, and knowing when it is there. Nothing is asked
   before somebody presses. Shared by the large prototype at the end of a page
   (Try) and by the working screens in the middle of it (Here). */
export type State = 'still' | 'asking' | 'live' | 'slow';

/** Figma does not say when it has drawn the first screen. Its frame loads twice, a door and then the prototype. After the second time it needs about 0.6 of the time gone so far. DOOR = how long to wait for the second time. */
const REST = 0.6, LEAST = 1800, DOOR = 13000, PATIENCE = 26000;

const HOME = 'https://www.figma.com';
/** `heard`: which screen is open in Figma now. It says so only to a page with an app id (`client`), and only then it obeys `tell` (developers.figma.com/docs/embeds/embed-api). `home`: lab only */
export function useFigma(src: string | null, client?: string, heard?: (id: string) => void, home = HOME) {
  const [state, setState] = useState<State>('still'), [run, setRun] = useState(0), frame = useRef<HTMLIFrameElement>(null), ears = useRef(heard); ears.current = heard;
  const tell = useCallback((m: { type: string; data?: Record<string, string> }) => frame.current?.contentWindow?.postMessage(m, home), [home]);
  const ask = () => { if (navigator.onLine === false) { setState('slow'); return; } setState('asking'); setRun((k) => k + 1); };
  /** put it away again: the frame leaves the page */
  const leave = () => { setState('still'); setRun(0); };
  useEffect(() => {
    if (!run || !src) return;
    const f = frame.current!, t0 = performance.now(); let id = 0, doors = 0;
    const done = () => setState('live'), late = window.setTimeout(() => setState((s) => (s === 'asking' ? 'slow' : s)), PATIENCE);
    const load = () => { if (client) return; window.clearTimeout(id); id = window.setTimeout(done, ++doors < 2 ? DOOR : Math.max(LEAST, (performance.now() - t0) * REST)); };
    const say = (e: MessageEvent) => { if (e.origin !== home || e.source !== f.contentWindow) return; const d = e.data as { type?: string; data?: { presentedNodeId?: string } } | null, t = d?.type; if (t === 'INITIAL_LOAD') done(); if (t === 'PRESENTED_NODE_CHANGED' && d?.data?.presentedNodeId) ears.current?.(d.data.presentedNodeId); if (t === 'LOGIN_SCREEN_SHOWN' || t === 'PASSWORD_SCREEN_SHOWN') setState('slow'); };
    f.addEventListener('load', load); window.addEventListener('message', say); f.src = src; f.focus({ preventScroll: true });
    return () => { window.clearTimeout(id); window.clearTimeout(late); f.removeEventListener('load', load); window.removeEventListener('message', say); };
  }, [run, src, client, home]);
  return { state, run, frame, ask, leave, tell };
}
