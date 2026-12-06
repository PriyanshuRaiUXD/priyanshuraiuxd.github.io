import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { CustomEase } from 'gsap/CustomEase';

/* Motion kernel: GSAP plugins registered once, one Lenis instance driven
   by the GSAP ticker so scroll, ScrollTrigger and every tween share a
   clock. With reduced motion there is no Lenis at all: native scrolling. */

gsap.registerPlugin(ScrollTrigger, Flip, CustomEase);
CustomEase.create('mech', '0.2,0,0,1');
CustomEase.create('snap', '0.34,1.4,0.64,1');

export const reducedMotion = (): boolean =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis: Lenis | null = null;

export function startScroll(): () => void {
  if (reducedMotion()) return () => {};
  lenis = new Lenis({ duration: 1.05, easing: (t) => 1 - Math.pow(1 - t, 4), wheelMultiplier: 1, touchMultiplier: 1.2 });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

export function scrollToTarget(target: string | number, immediate = false) {
  const offset = -56;
  if (lenis) {
    lenis.scrollTo(target, { offset: typeof target === 'number' ? 0 : offset, immediate });
    return;
  }
  if (typeof target === 'number') { window.scrollTo(0, target); return; }
  const el = document.querySelector(target);
  if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + offset);
}

/** Hold the page still while a sheet is open. */
export function lockScroll(on: boolean) {
  if (lenis) { if (on) lenis.stop(); else lenis.start(); }
  document.documentElement.style.overflow = on ? 'hidden' : '';
}

export { gsap, ScrollTrigger, Flip };
