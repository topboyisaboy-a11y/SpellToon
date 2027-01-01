import type { CSSProperties } from 'react';
import { SIZES } from './sizes';
import './place-name.css';

/** The ribbon with a place's name. Where there is little room a long name can go on two lines. */
export default function PlaceName({ id, name, stack }: { id: string; name: string; /** the screens where it does, as a media query */ stack?: string }) {
  const [one, two] = SIZES[id];
  const [[w, h], [w2, h2]] = [one, (stack && two) || one];
  return (
    <picture className="place-name" style={{ '--w': w, '--h': h, '--w2': w2, '--h2': h2 } as CSSProperties}>
      {stack && two && <source media={stack} srcSet={`/places/${id}-2.svg`} />}
      <img src={`/places/${id}.svg`} alt={name} draggable="false" />
    </picture>
  );
}
