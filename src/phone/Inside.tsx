import { useEffect, useState } from 'react';
import { Lockup } from '../board/core/parts';
import type { World } from '../board/core/types';
import { PartName } from '../cases/chapter';
import { followGround } from '../cases/ground';
import { letGo } from '../cases/loop';

/* Inside a project: its logo and name, the chapter one is in, and the way back. Nothing else. The row
   is paper of the page itself, so words pass under a clean edge. */
export function Row({ w, onBack }: { w: World; onBack: () => void }) {
  const [loop, setLoop] = useState<string | null>(null), [here, setHere] = useState('');
  useEffect(() => {
    let id = 0; const main = document.getElementById('main')!, g = followGround(40, 30);
    const look = () => { id = 0; const deep = scrollY > 24 ? '1' : ''; if (main.dataset.deep !== deep) main.dataset.deep = deep; /* the button keeps its word a little past the end of an open loop */ setLoop([...document.querySelectorAll<HTMLElement>('.c-loop-deep')].filter((e) => { const b = e.getBoundingClientRect(); return b.top < innerHeight * 0.55 && b.bottom > -innerHeight * 0.3; }).pop()?.dataset.loop ?? null); /* until somebody scrolls it says whose page this is */ setHere(deep ? [...document.querySelectorAll<HTMLElement>('.p-in [data-part]')].filter((e) => !e.closest('.c-loop-deep') && e.getBoundingClientRect().top < innerHeight * 0.5).pop()?.dataset.part ?? '' : ''); g.look(); };
    const on = () => { if (!id) id = requestAnimationFrame(look); }; look(); window.addEventListener('scroll', on, { passive: true });
    return () => { cancelAnimationFrame(id); window.removeEventListener('scroll', on); main.dataset.deep = ''; g.end(); };
  }, [w]);
  return <header className="p-row" data-tone={w.tone} style={{ color: w.ink }}><Lockup w={w} size="s" line={here ? <PartName name={here} /> : 'Priyanshu Rai'} />{loop ? <button key="loop" type="button" onClick={() => letGo(loop)}><span>Close this part</span></button> : <button key="back" type="button" onClick={onBack}><span>All projects</span></button>}</header>;
}
