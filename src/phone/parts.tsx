import { createContext, useContext, useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { Lockup, useOpen } from '../board/core/parts';
import type { World } from '../board/core/types';
import type { Piece, Strip } from './strip';

/* What a piece of the strip is made of. How to use it: HOW.md */
export const StripCtx = createContext<Strip | null>(null);
/** the paper a piece stands on */
export const PaperCtx = createContext<{ el: { current: HTMLElement | null }; w: World | null }>({ el: { current: null }, w: null });

/** hands the drawing and the golden line of a piece to the strip. Call it once per piece; what it closes over may change on every render */
export function useStrip(piece: Piece): Strip {
  const strip = useContext(StripCtx)!, { el } = useContext(PaperCtx), now = useRef(piece); now.current = piece;
  useEffect(() => strip.add(el.current!, now), [strip, el]);
  useEffect(() => { strip.again(); });
  return strip;
}
export const useWorld = () => useContext(PaperCtx).w!;

/** words over the drawing, at a place of the piece. x and y in px of a 390 px wide window, they grow with it */
export const Say = ({ x, y, children, className = '', ground, style }: { x: number; y: number; children: ReactNode; className?: string; /** colour of the paper behind the words, so that lines stop before them */ ground?: string; style?: CSSProperties }) =>
  <p className={`p-say ${className}`} style={{ left: `calc(${x} * var(--u))`, top: `calc(${y} * var(--u))`, ...(ground ? { background: ground, boxShadow: `0 0 8px 7px ${ground}` } : {}), ...style }}>{children}</p>;

/** logo, name, one quiet line */
export const Who = ({ line }: { line?: ReactNode }) => <Lockup w={useWorld()} line={line} className="p-who" />;

/** the way into the project. The paper unfolds exactly where this button stands */
export function Unfold({ quiet, children = 'See the whole project', className = '' }: { quiet?: boolean; children?: ReactNode; className?: string }) {
  const open = useOpen(), w = useWorld();
  return <button type="button" className={`k-btn p-unfold ${className}`} data-quiet={quiet ? '' : undefined} onClick={(e) => open(w.slug, e.currentTarget)}>{children}</button>;
}
