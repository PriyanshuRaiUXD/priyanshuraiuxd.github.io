import { lazy, Suspense } from 'react';
import { isStrip, useIsStrip } from '../phone/when';

/* The board for every window with room for it, the strip for phones. They share
   the projects and nothing else, and only the one that is needed is loaded. */
const desk = () => import('./Desk'), strip = () => import('../phone/Phone');
void (isStrip() ? strip() : desk()).catch(() => {});
const Desk = lazy(desk), Phone = lazy(strip);

export function Host({ slug }: { slug: string | null }) {
  const phone = useIsStrip();
  return <Suspense fallback={null}>{phone ? <Phone slug={slug} /> : <Desk slug={slug} />}</Suspense>;
}
