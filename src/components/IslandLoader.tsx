import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useProgress } from '@react-three/drei';
import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-800.css';
import './IslandLoader.css';
import { StackedLogo } from '../brand/Logo';
import { getIslandBytes, subscribeIslandBytes } from './islandDownload';

// Short facts taken from the island's own activities.
const FACTS = [
  'Egusi soup is made with ground melon seeds.',
  'Puff-puff dough rises because of yeast.',
  'Giraffes are the tallest animals on land.',
  'Each cashew nut grows under its own cashew apple.',
  'Yams grow under the ground, hidden in the soil.',
  'A seed needs water, air and warmth to start growing.',
  'Elephants use their trunks to drink, smell and say hello.',
  'Mango trees can grow taller than a house.',
];

/** The opening: one big picture of the island, the logo, and a bar that fills while the 3D island arrives. */
export default function IslandLoader({ onEnter }: { /** The child tapped Play. */ onEnter: () => void }) {
  const { progress, active, total, errors } = useProgress();
  const bytes = useSyncExternalStore(subscribeIslandBytes, getIslandBytes);
  const loaded = total > 0 && !active && (progress >= 100 || errors.length > 0);

  const [shown, setShown] = useState(0); // 0..1, what the bar displays
  const [art, setArt] = useState(false);
  const [fact, setFact] = useState(() => Math.floor(Math.random() * FACTS.length));
  const go = useRef<HTMLButtonElement>(null);
  const target = useRef(0);
  const done = loaded && shown >= 0.999;

  // Bytes of the island file when the server tells its size, otherwise whole files.
  // The last few percent are left for building the scene after the download.
  useEffect(() => {
    target.current = loaded ? 1 : bytes >= 0 ? Math.min(bytes * 0.96, 0.96) : Math.min(progress / 100, 0.96);
  }, [progress, loaded, bytes]);

  // ease the bar towards the real progress; it never runs ahead of it and never goes back
  useEffect(() => {
    let raf = 0;
    let last = 0;
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      setShown((at) => (at < target.current ? Math.min(target.current, at + Math.max((target.current - at) * dt * 5, dt * 0.25)) : at));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (done) { go.current?.focus({ preventScroll: true }); return; }
    const timer = window.setInterval(() => setFact((i) => (i + 1) % FACTS.length), 4500);
    return () => window.clearInterval(timer);
  }, [done]);

  const pct = Math.round(shown * 100);
  return (
    <div className="op">
      <picture className={art ? 'op-art is-in' : 'op-art'}>
        <source media="(max-aspect-ratio: 4/5)" srcSet="/opening/tall.webp" />
        <img src="/opening/wide.webp" alt="" onLoad={() => setArt(true)} />
      </picture>
      <img className="op-cloud" src="/opening/cloud-2.webp" alt="" />
      <div className="op-logo"><StackedLogo /></div>
      <div className="op-parrot"><img src="/opening/parrot.webp" alt="" /><img src="/opening/cloud-1.webp" alt="" /></div>
      <div className={done ? 'op-foot' : 'op-foot is-loading'}>
        {done ? <button className="op-go" type="button" ref={go} onClick={onEnter}>Play</button> : (
          <>
            <div className="op-bar" role="progressbar" aria-label="Loading the island" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
              <span style={{ transform: `scaleX(${shown})` }} />
              <b>{pct}%</b>
            </div>
            <p className="op-fact" key={fact}>{FACTS[fact]}</p>
          </>
        )}
      </div>
    </div>
  );
}
