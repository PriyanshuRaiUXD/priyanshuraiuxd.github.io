import { useState } from 'react';
import { useApp } from '../../state/app';
import { PROFILE } from '../../data/profile';
import { DotGround, Magnet, ScrubWords } from '../ui/Fx';
import { Link } from '../../lib/router';

export function Contact() {
  const { ui } = useApp();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch { /* clipboard blocked: the address is visible and selectable */ }
  };
  return (
    <section id="contact" className="section contact">
      <DotGround />
      <div className="wrap">
        <h2 className="display"><ScrubWords text={ui('contactTitle')} /></h2>
        <a className="contact-mail" href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
        <div className="contact-actions">
          <Magnet><button type="button" className="btn" onClick={copy} aria-live="polite">{copied ? ui('copied') : ui('copy')}</button></Magnet>
          <Magnet><a className="btn" href={PROFILE.linkedin} target="_blank" rel="noreferrer noopener">LinkedIn</a></Magnet>
          <Magnet><Link className="btn" href="/cv">{ui('cv')}</Link></Magnet>
        </div>
        <footer className="foot">
          <p>{ui('footBuilt')}</p>
          <p>© {new Date().getFullYear()}</p>
        </footer>
      </div>
    </section>
  );
}
