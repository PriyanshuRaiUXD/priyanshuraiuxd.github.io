import { useEffect, useState, type AnchorHTMLAttributes, type MouseEvent } from 'react';

/* A site with four kinds of pages does not need a routing library. History API,
   real <a href> links, and the addresses of the old site (/case/<slug>), so
   every link that was ever shared still lands. */

export type Route =
  | { name: 'home' }
  | { name: 'about' }
  | { name: 'cv' }
  | { name: 'case'; slug: string }
  /** the running part of a project alone in the window, a link one can send: /run/<slug> */
  | { name: 'run'; slug: string }
  | { name: 'lost' };

const LEGACY: Record<string, string> = { '/about.html': '/about', '/bench': '/', '/cv.html': '/cv', '/resume': '/cv' };
/** projects that became another one */
const MOVED: Record<string, string> = { aitrust: 'foureyes' };

export function parse(pathname: string): Route {
  const path = pathname.replace(/\/index\.html$/, '/').replace(/\/+$/, '') || '/';
  if (path === '/') return { name: 'home' };
  if (path === '/about') return { name: 'about' };
  if (path === '/cv') return { name: 'cv' };
  const r = /^\/run\/([a-z0-9-]+)$/.exec(path); if (r) return { name: 'run', slug: r[1]! };
  const m = /^\/case\/([a-z0-9-]+)(?:\/full)?$/.exec(path);
  return m ? { name: 'case', slug: MOVED[m[1]!] ?? m[1]! } : { name: 'lost' };
}

const EVENT = 'pr:navigate';

export function navigate(to: string) {
  const url = new URL(to, location.href);
  if (url.pathname === location.pathname && url.hash) {
    history.replaceState(history.state, '', url);
    document.getElementById(url.hash.slice(1))?.scrollIntoView();
    return;
  }
  history.pushState(null, '', url);
  window.dispatchEvent(new Event(EVENT));
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => {
    const legacy = LEGACY[location.pathname.replace(/\/+$/, '')];
    if (legacy) history.replaceState(null, '', legacy);
    return parse(location.pathname);
  });
  useEffect(() => {
    const sync = () => setRoute(parse(location.pathname));
    window.addEventListener('popstate', sync);
    window.addEventListener(EVENT, sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener(EVENT, sync);
    };
  }, []);
  return route;
}

export function Link({ href, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(href);
  };
  return <a href={href} onClick={handle} {...rest} />;
}
