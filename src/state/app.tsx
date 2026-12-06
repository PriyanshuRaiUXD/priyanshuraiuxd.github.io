import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { L, Lang } from '../data/projects';
import { UI, type UiKey } from '../i18n/ui';

/* ═══ GLOBAL STATE ENGINE ═══════════════════════════════════════════════════
   Two switches drive the whole site: language and X-Ray. Both are written
   to <html> as attributes so CSS can respond without a re-render, both
   persist, and both have a keyboard shortcut. */

interface AppState {
  lang: Lang;
  setLang: (l: Lang) => void;
  /** translate a content pair */
  t: (l: L) => string;
  /** translate an interface key */
  ui: (k: UiKey) => string;
  xray: boolean;
  setXray: (on: boolean) => void;
}

const Ctx = createContext<AppState | null>(null);

const read = (key: string): string | null => {
  try { return localStorage.getItem(key); } catch { return null; }
};
const write = (key: string, value: string) => {
  try { localStorage.setItem(key, value); } catch { /* private mode: state still works for the session */ }
};

function initialLang(): Lang {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'de' || q === 'en') return q;
  const saved = read('pr.lang');
  if (saved === 'de' || saved === 'en') return saved;
  return navigator.language.toLowerCase().startsWith('de') ? 'de' : 'en';
}

function initialXray(): boolean {
  const q = new URLSearchParams(location.search).get('xray');
  if (q === '1') return true;
  if (q === '0') return false;
  return read('pr.xray') === '1';
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const [xray, setXrayState] = useState<boolean>(initialXray);

  useEffect(() => {
    document.documentElement.lang = lang;
    write('pr.lang', lang);
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.xray = xray ? 'on' : 'off';
    write('pr.xray', xray ? '1' : '0');
  }, [xray]);

  const setLang = useCallback((l: Lang) => setLangState(l), []);

  /* The flip is a physical event: a scan line crosses the viewport while
     the state changes underneath it. */
  const setXray = useCallback((on: boolean) => {
    const sweep = document.getElementById('xr-sweep');
    if (sweep) {
      sweep.classList.remove('run');
      void sweep.offsetWidth;
      sweep.classList.add('run');
    }
    navigator.vibrate?.(8);
    setXrayState(on);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (e.key === 'x' || e.key === 'X') setXray(!document.documentElement.dataset.xray?.startsWith('on'));
      if (e.key === 'l' || e.key === 'L') setLangState((v) => (v === 'en' ? 'de' : 'en'));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setXray]);

  const value = useMemo<AppState>(() => ({
    lang,
    setLang,
    t: (l) => l[lang],
    ui: (k) => UI[k][lang],
    xray,
    setXray,
  }), [lang, setLang, xray, setXray]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp outside AppProvider');
  return v;
}

/** Attributes for an X-Ray callout: the tokens an element is built from,
 *  and optionally the HCI decision behind it. Rendered by CSS, see xray.css. */
export function spec(tokens: string, why?: string): Record<string, string> {
  return why ? { 'data-spec': tokens, 'data-why': why } : { 'data-spec': tokens };
}
