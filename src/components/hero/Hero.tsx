import { useApp } from '../../state/app';
import { PROFILE } from '../../data/profile';
import { Reveal, useSeen } from '../ui/Reveal';
import { HeroGround, groundFromUrl } from './HeroGround';

/* The opening is one sentence about what he does, set large, and two facts
   under it. The sentence arrives word by word; the facts follow it. */
export function Hero() {
  const { t } = useApp();
  const [ref, seen] = useSeen<HTMLElement>(true);
  const ground = groundFromUrl();
  return (
    <section ref={ref} className="hero" data-on={seen} aria-label={PROFILE.name}>
      {ground && <HeroGround kind={ground} />}
      <div className="wrap">
        <p className="hero-eyebrow">UX Designer &amp; Design Technologist</p>
        <h1 className="hero-title"><Reveal text={t(PROFILE.statement)} on={seen} by="letter" /></h1>
        <div className="hero-foot">
          <p className="hero-facts">{t(PROFILE.facts)}</p>
          <p className="hero-avail"><span className="dot" /><span className="shine">{t(PROFILE.availability)}</span></p>
        </div>
      </div>
    </section>
  );
}
