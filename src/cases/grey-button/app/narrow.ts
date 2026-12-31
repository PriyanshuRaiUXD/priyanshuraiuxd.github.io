import { useSyncExternalStore } from 'react';

/** below this width the program is the one made for the phone */
const NARROW = '(max-width: 959.98px)';

function listen(onChange: () => void) {
  const query = matchMedia(NARROW);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

/** true in a window as narrow as a phone or a small tablet. useSyncExternalStore is React's own way to follow a value
    that lives outside React: how to listen to it, and how to read it */
export function useNarrow(): boolean {
  return useSyncExternalStore(listen, () => matchMedia(NARROW).matches);
}
