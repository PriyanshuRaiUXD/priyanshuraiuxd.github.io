import type { ComponentProps } from 'react';
import './own.css';

/* What stands beside every picture of the viewer, always in these words. The
   originals stayed at ZEISS. Version 7 never was there, so nothing of it was
   rebuilt: its first sentence is a different one. `children`: one more quiet
   remark. Everything else goes to the paragraph, also its place on the board. */
export const Own = ({ seven, children, className = '', ...rest }: ComponentProps<'p'> & { /** beside version 7 */ seven?: boolean }) => (
  <p {...rest} className={`z-own ${className}`}><b>{seven ? 'Made in 2026, never at ZEISS.' : 'My rebuild, 2026. The original is at ZEISS.'}</b> <span>{'Made\u2011up\u00a0ears.'}{children && <> {children}</>}</span></p>
);

