import { useEffect, useEffectEvent, useState } from 'react';
import './Curtain.css';
import { calm } from './framing';

// Where each cloud stops, in percent of the screen, and its width in the longer side of the screen.
const CLOUDS = [
  [-18, -14, 74], [44, -18, 80], [-26, 18, 82], [38, 14, 86], [-12, 44, 88], [48, 40, 78], [-24, 66, 80], [30, 70, 90],
] as const;

/** Clouds close over the screen, the scene behind changes, and they part again. */
export default function Curtain({ onClosed, onGone }: { onClosed: () => void; onGone: () => void }) {
  const [open, setOpen] = useState(false);
  const closed = useEffectEvent(onClosed);
  const gone = useEffectEvent(onGone);
  useEffect(() => {
    const quick = calm();
    const timers = [
      window.setTimeout(closed, quick ? 200 : 680),
      window.setTimeout(() => setOpen(true), quick ? 260 : 860),
      window.setTimeout(gone, quick ? 500 : 2100),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, []);
  return (
    <div className={open ? 'curtain is-open' : 'curtain'} aria-hidden="true">
      {CLOUDS.map(([x, y, w], i) => (
        <img key={i} src={`/opening/cloud-${(i % 2) + 1}.webp`} alt="" className={x < 25 && i % 2 === 0 ? 'is-left' : 'is-right'}
          style={{ left: `${x}%`, top: `${y}%`, width: `${w}vmax`, '--wait': `${(i % 4) * 45}ms` } as React.CSSProperties} />
      ))}
    </div>
  );
}
