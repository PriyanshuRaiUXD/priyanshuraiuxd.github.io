import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react';
import { worldOf } from './board/core/worlds';
import { useRoute } from './lib/router';

/* Parts that never load each other: the board with the projects, and the two
   pages about the person. */
const Host = lazy(() => import('./board/Host').then((m) => ({ default: m.Host })));
const About = lazy(() => import('./me/About'));
const Cv = lazy(() => import('./me/Cv'));
const Run = lazy(() => import('./cases/grey-button/app/Full'));
const Lost = lazy(() => import('./me/Lost'));

export function App() {
  const route = useRoute(), w = route.name === 'case' ? worldOf(route.slug) : undefined;
  /* an old address (/case/aitrust, /case/zeiss/full) shows the page that took its place, and says so in the bar of the browser */
  useLayoutEffect(() => { if (route.name === 'case' && location.pathname.replace(/\/+$/, '') !== `/case/${route.slug}`) history.replaceState(history.state, '', `/case/${route.slug}${location.hash}`); }, [route]);
  /* the page before this one: whoever came from the board goes back to the same place on it */
  const now = useRef<string>(route.name), before = useRef<string | null>(null); if (now.current !== route.name) { before.current = now.current; now.current = route.name; }
  useEffect(() => { if (route.name === 'home') document.documentElement.lang = 'en'; }, [route.name]);
  return (
    <Suspense fallback={null}>
      {route.name === 'run' && route.slug === 'grey-button' ? <Run /> : route.name === 'about' ? <About from={before.current} /> : route.name === 'cv' ? <Cv from={before.current} /> : route.name === 'home' || w?.ready ? <Host slug={w?.slug ?? null} /> : <Lost from={before.current} />}
    </Suspense>
  );
}
