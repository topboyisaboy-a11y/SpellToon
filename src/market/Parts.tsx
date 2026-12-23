import { useRef } from 'react';
import type { ButtonHTMLAttributes, PointerEvent } from 'react';
import { symbol } from './content';
import { url } from './url';

/** A picture file, or an emoji. */
export const Pic = ({ of }: { of: string }) => (of.includes('.')
  ? <img className="m-pic" src={url(of)} alt="" draggable={false} />
  : <span className="m-pic is-emoji" aria-hidden="true">{of}</span>);

export const Tag = ({ price }: { price: number }) => <span className="tag">{symbol(price)}</span>;

/** Toy money. It is drawn to look like play money, never like a real note. */
export const Note = ({ value }: { value: number }) => (
  <span className="note" data-value={value}><span>{symbol(value)}</span></span>
);

/** The button that says "I have finished". Its place stays, so nothing jumps when it goes. */
export const Go = ({ label, done, disabled, onClick }: { label: string; done: boolean; disabled: boolean; onClick: () => void }) => (
  <div className="stall-dock">
    {!done && <button type="button" className="game-button stall-go" disabled={disabled} onClick={onClick}>{label}</button>}
  </div>
);

type CarryProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick' | 'onDrop'> & {
  /** Where it can be dropped, as a CSS selector inside the board. There can be several places. */
  to: string;
  /** Gives the place it was dropped on, or nothing when it was tapped. */
  onDrop: (place?: HTMLElement) => void;
};

/** Something a child can drag to its place, or simply tap. */
export function Carry({ to, onDrop, className = '', ...rest }: CarryProps) {
  const from = useRef<{ x: number; y: number } | null>(null);
  const dragged = useRef(false);

  function move(e: PointerEvent<HTMLButtonElement>) {
    if (!from.current) return;
    const x = e.clientX - from.current.x;
    const y = e.clientY - from.current.y;
    if (Math.hypot(x, y) > 10) dragged.current = true;
    if (dragged.current) e.currentTarget.style.translate = `${x}px ${y}px`;
  }
  function drop(e: PointerEvent<HTMLButtonElement>) {
    if (!from.current) return;
    from.current = null;
    e.currentTarget.style.translate = '';
    if (!dragged.current) return;
    // the click that follows a drag must not count as a tap as well
    window.setTimeout(() => { dragged.current = false; });
    if (e.type !== 'pointerup') return;
    const place = [...e.currentTarget.closest('.room-board')!.querySelectorAll<HTMLElement>(to)].find((spot) => {
      const box = spot.getBoundingClientRect();
      return e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom;
    });
    if (place) onDrop(place);
  }

  return (
    <button
      type="button"
      {...rest}
      className={`carry ${className}`}
      onPointerDown={(e) => {
        from.current = { x: e.clientX, y: e.clientY };
        dragged.current = false;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={move}
      onPointerUp={drop}
      onPointerCancel={drop}
      onClick={() => { if (!dragged.current) onDrop(); }}
    />
  );
}
