import { useEffect, useRef } from 'react';
import { vars } from '../farm/touch';
import { choosePlayer, useHome } from './store';
import { KID_COLOURS } from './colours';
import './who.css';

/** "Who is playing?" for families with more than one child. */
export default function WhoPlays({ onClose }: { onClose: () => void }) {
  const kids = useHome((s) => s.home?.kids) ?? [];
  const player = useHome((s) => s.player);
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => { box.current?.showModal(); }, []);
  return (
    <dialog className="who" ref={box} onClose={onClose} aria-labelledby="who-title">
      <h2 id="who-title">Who is playing?</h2>
      <div>
        {kids.map((kid, i) => (
          <button type="button" key={kid.id} style={vars({ '--color': KID_COLOURS[i] })} aria-pressed={kid.id === player} onClick={() => { choosePlayer(kid.id); onClose(); }}>
            <span aria-hidden="true">{kid.name[0].toUpperCase()}</span>
            <strong>{kid.name}</strong>
          </button>
        ))}
      </div>
    </dialog>
  );
}
