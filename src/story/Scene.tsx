// The drawn places of Storyland, and the words that light up while Aunty Ada reads them.
import { useEffect, useState } from 'react';
import { vars } from '../farm/touch';
import { Pic } from '../market/Parts';
import { reading, useSpeaking } from '../school/voice';
import { art } from './stories';
import type { Picture } from './stories';

interface SceneProps {
  of: Picture;
  /** Whether the glowing thing has been tapped. */
  after?: boolean;
  /** Which thing glows, and what a tap on it does. */
  glow?: number;
  onTap?: () => void;
  label?: string;
}

/** One picture of a story. Every size is part of its width, so it looks the same on every screen. */
export function Scene({ of, after = false, glow, onTap, label }: SceneProps) {
  const spot = glow === undefined ? undefined : of.things[glow];
  return (
    <div className="t-scene">
      <Pic of={art(`bg-${of.place}`)} />
      {of.things.map(([name, x, y, width, when], i) => (!when || (when === 'after') === after) && (
        <span key={i} className={`t-thing${i === glow && !after ? ' is-glowing' : ''}${when === 'after' ? ' arrives' : ''}`} style={vars({ '--x': `${x}%`, '--y': `${100 - y}%`, '--w': `${width}%` })}>
          <Pic of={art(name)} />
        </span>
      ))}
      {onTap && spot && <button type="button" className="t-touch" aria-label={label} onClick={onTap} style={vars({ '--x': `${spot[1]}%`, '--y': `${100 - spot[2]}%`, '--w': `${Math.max(spot[3], 24)}%` })} />}
    </div>
  );
}

/** Written words. The word that Aunty Ada is saying lights up, so children see that print is speech. */
export function ReadAlong({ text, className = '' }: { text: string; className?: string }) {
  const speaking = useSpeaking();
  const words = text.split(' ');
  const [at, setAt] = useState(-1);

  useEffect(() => {
    if (!speaking) return;
    // a longer word takes longer to say, and a stop or a comma is a short rest
    const weight = text.split(' ').map((word) => word.length + (/[.,?!]$/.test(word) ? 4 : 1.5));
    const all = weight.reduce((sum, n) => sum + n, 0);
    const timer = window.setInterval(() => {
      const now = reading();
      if (now?.line !== text) return setAt(-1);
      let left = now.part * all;
      setAt(weight.findIndex((n) => (left -= n) <= 0));
    }, 60);
    return () => clearInterval(timer);
  }, [speaking, text]);

  return <p className={`t-words ${className}`}>{words.map((word, i) => <span key={i} className={speaking && i === at ? 'is-now' : ''}>{word} </span>)}</p>;
}
