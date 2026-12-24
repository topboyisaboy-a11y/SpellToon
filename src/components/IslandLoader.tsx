import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { CSSProperties } from 'react';
import { useProgress } from '@react-three/drei';
import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-800.css';
import './IslandLoader.css';
import { addStars } from './stars';
import { getIslandBytes, subscribeIslandBytes } from './islandDownload';

// The six places, in the order they "wake up" while the island downloads.
// `a` is the angle (degrees) of each badge around the island.
const PLACES = [
  { id: 'knowledge', name: 'Knowledge Village', color: '#477DEB', a: -150 },
  { id: 'market', name: 'Market Square', color: '#F47745', a: -90 },
  { id: 'safari', name: 'Safari Land', color: '#FFB52E', a: -30 },
  { id: 'farm', name: 'Green Farm', color: '#16A56B', a: 30 },
  { id: 'story', name: 'Storyland', color: '#9B5DE5', a: 90 },
  { id: 'funpark', name: 'Fun Park', color: '#EF476F', a: 150 },
];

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

const BALLOONS: Record<string, string> = {
  red: '#EF4444',
  blue: '#3B82F6',
  yellow: '#FACC15',
  green: '#22C55E',
  purple: '#A855F7',
  orange: '#F97316',
};
const COLOURS = Object.keys(BALLOONS);

type Props = {
  /** Called once the child taps "Let's explore!", after the fade-out. */
  onEnter: (starsCollected: number) => void;
};

export default function IslandLoader({ onEnter }: Props) {
  const { progress, active, total, errors } = useProgress();
  const bytes = useSyncExternalStore(subscribeIslandBytes, getIslandBytes);
  const loaded = total > 0 && !active && (progress >= 100 || errors.length > 0);

  const [shown, setShown] = useState(0); // 0..1, what the bar displays
  const [stars, setStars] = useState(0);
  const [factIndex, setFactIndex] = useState(0);
  const [factVisible, setFactVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);

  const fxRef = useRef<HTMLDivElement>(null); // balloons and confetti live here, outside React's children
  const ringRef = useRef<HTMLDivElement>(null);
  const islandRef = useRef<HTMLDivElement>(null);
  const goRef = useRef<HTMLButtonElement>(null);
  const targetRef = useRef(0);
  const shownRef = useRef(0);
  const reduceMotion = useRef(
    typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  const done = loaded && shown >= 0.999;

  // keep the latest real progress where the animation loop can read it
  useEffect(() => {
    // bytes of the island file when the server reports its size; otherwise whole files done.
    // The last few percent are left for building the 3D scene after the download.
    targetRef.current = loaded ? 1 : bytes >= 0 ? Math.min(bytes * 0.96, 0.96) : Math.min(progress / 100, 0.96);
  }, [progress, loaded, bytes]);

  // ease the bar towards the real progress; it never runs ahead of it and never goes back
  useEffect(() => {
    let raf = 0;
    let last = 0;
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      const target = targetRef.current;
      const cur = shownRef.current;
      if (cur < target) {
        const next = Math.min(target, cur + Math.max((target - cur) * dt * 5, dt * 0.25));
        shownRef.current = next;
        setShown(next);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  // rotate the fun facts while loading
  useEffect(() => {
    if (done) return;
    let swap = 0;
    const id = window.setInterval(() => {
      setFactVisible(false);
      swap = window.setTimeout(() => {
        setFactIndex((i) => (i + 1) % FACTS.length);
        setFactVisible(true);
      }, 350);
    }, 4500);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(swap);
    };
  }, [done]);

  // fit the island and the oval of place badges to the space the screen gives
  useEffect(() => {
    const ring = ringRef.current;
    const island = islandRef.current;
    if (!ring || !island) return;
    const layout = () => {
      const W = ring.clientWidth;
      const H = ring.clientHeight;
      const bw = Math.round(Math.max(58, Math.min(96, Math.min(W, H) * 0.2)));
      ring.style.setProperty('--il-bw', bw + 'px');
      const iw = Math.min(W * 0.8, (H - bw * 0.6) * 1.38 * 0.78);
      island.style.width = iw + 'px';
      island.style.height = iw / 1.38 + 'px';
      island.style.left = (W - iw) / 2 + 'px';
      island.style.top = (H - iw / 1.38) / 2 + 'px';
      const rx = Math.min(W / 2 - bw / 2 - 6, iw * 0.62);
      const ry = H / 2 - bw / 2 - 14;
      ring.querySelectorAll<HTMLElement>('.il-place').forEach((el, i) => {
        const r = (PLACES[i].a * Math.PI) / 180;
        const lw = el.querySelector('span')?.offsetWidth || bw;
        const half = Math.max(bw, lw) / 2 + 6;
        el.style.left = Math.max(half, Math.min(W - half, W / 2 + rx * Math.cos(r))) + 'px';
        el.style.top = H / 2 + ry * Math.sin(r) + 'px';
      });
    };
    const ro = new ResizeObserver(layout);
    ro.observe(ring);
    return () => ro.disconnect();
  }, []);

  // balloons float up while loading; tapping one pops it for a star
  useEffect(() => {
    const stage = fxRef.current;
    if (!stage || done) return;
    const reduce = reduceMotion.current;

    const pop = (b: HTMLButtonElement) => {
      if (b.dataset.popped) return;
      b.dataset.popped = '1';
      const r = b.getBoundingClientRect();
      const st = stage.getBoundingClientRect();
      const label = document.createElement('div');
      label.className = 'il-pop';
      label.textContent = '+1 ★';
      label.style.left = r.left - st.left + 8 + 'px';
      label.style.top = r.top - st.top + 10 + 'px';
      stage.appendChild(label);
      window.setTimeout(() => label.remove(), 950);
      if (!reduce) {
        for (let i = 0; i < 8; i++) {
          const bit = document.createElement('i');
          bit.className = 'il-bit';
          bit.style.setProperty('--c', BALLOONS[b.dataset.c || 'red']);
          bit.style.left = r.left - st.left + r.width / 2 + 'px';
          bit.style.top = r.top - st.top + r.height / 3 + 'px';
          stage.appendChild(bit);
          const ang = (i / 8) * Math.PI * 2;
          const dist = 50 + Math.random() * 40;
          bit.animate(
            [
              { transform: 'translate(0,0) rotate(0)' },
              {
                transform: `translate(${Math.cos(ang) * dist}px,${Math.sin(ang) * dist + 30}px) rotate(${200 + i * 40}deg)`,
                opacity: 0,
              },
            ],
            { duration: 650, easing: 'ease-out' },
          ).onfinish = () => bit.remove();
        }
      }
      b.remove();
      setStars((s) => s + 1);
    };

    const spawn = () => {
      const c = COLOURS[Math.floor(Math.random() * COLOURS.length)];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'il-balloon';
      b.dataset.c = c;
      b.setAttribute('aria-label', 'Pop balloon for a star');
      b.style.left = 6 + Math.random() * 82 + '%';
      b.innerHTML = `<img src="/loader/b-${c}.webp" alt="">`;
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        pop(b);
      });
      b.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          pop(b);
        }
      });
      stage.appendChild(b);
      if (reduce) {
        b.style.bottom = 20 + Math.random() * 40 + '%';
        window.setTimeout(() => b.remove(), 4000);
      } else {
        const h = stage.clientHeight + 180;
        const sway = (Math.random() - 0.5) * 60;
        b.animate(
          [
            { transform: 'translate(0,0)' },
            { transform: `translate(${sway}px,${-h * 0.5}px)` },
            { transform: `translate(${-sway}px,${-h}px)` },
          ],
          { duration: 6500 + Math.random() * 2500, easing: 'linear' },
        ).onfinish = () => b.remove();
      }
    };

    let timer = window.setTimeout(function next() {
      spawn();
      timer = window.setTimeout(next, 1100 + Math.random() * 900);
    }, 400);
    return () => {
      window.clearTimeout(timer);
      stage.querySelectorAll('.il-balloon').forEach((n) => n.remove());
    };
  }, [done]);

  useEffect(() => {
    if (done) goRef.current?.focus({ preventScroll: true });
  }, [done]);

  const enter = () => {
    if (leaving) return;
    addStars(stars);
    setLeaving(true);
    window.setTimeout(() => onEnter(stars), reduceMotion.current ? 0 : 450);
  };

  const pct = Math.round(shown * 100);
  const current = Math.min(PLACES.length - 1, Math.floor(shown * PLACES.length));
  const status = done ? 'Your island is ready!' : `Waking up ${PLACES[current].name}…`;
  const hint = done
    ? stars
      ? `You collected ${stars} star${stars === 1 ? '' : 's'}. They're waiting on your island.`
      : 'So many places to explore. Where will you go first?'
    : 'Pop the balloons to collect stars while you wait';

  return (
    <div className={`il-stage${leaving ? ' il-leaving' : ''}`}>
      <div className="il-scene" aria-hidden="true" />
      <div className="il-stars" aria-hidden="true" />
      <div className="il-cloud" style={{ top: '12%', width: 120, animationDuration: '46s', animationDelay: '-8s' }} aria-hidden="true" />
      <div className="il-cloud" style={{ top: '24%', width: 90, animationDuration: '38s', animationDelay: '-26s' }} aria-hidden="true" />
      <div className="il-cloud" style={{ top: '6%', width: 70, animationDuration: '52s', animationDelay: '-40s' }} aria-hidden="true" />

      <div className="il-fx" ref={fxRef} />

      <header className="il-header">
        <div className="il-logo" role="img" aria-label="Spelltune">
          {'SPELLTUNE'.split('').map((ch, i) => (
            <span key={i} style={{ '--i': i } as CSSProperties}>
              {ch}
            </span>
          ))}
        </div>
      </header>

      <div className="il-world">
        <div className="il-ring" ref={ringRef}>
          <div className="il-island" ref={islandRef}>
            <img src="/loader/island.webp" alt="The Spelltune learning island floating above the sea" />
            <div className="il-shadow" />
          </div>
          {PLACES.map((pl, i) => {
            const on = done || i < current || (i === current && shown > 0.02);
            const now = i === current && !done;
            return (
              <div
                key={pl.id}
                className={`il-place${on ? ' on' : ''}${now ? ' now' : ''}`}
                style={{ '--c': pl.color } as CSSProperties}
              >
                <div className="il-badge">
                  <img src={`/loader/${pl.id}.webp`} alt="" />
                </div>
                <span>{pl.name}</span>
              </div>
            );
          })}
        </div>
      </div>

      <section className={`il-panel${done ? ' done' : ''}`} aria-live="polite">
        <img className="il-parrot" src="/loader/parrot.webp" alt="" />
        <div className="il-row">
          <p className="il-status">{status}</p>
          <div className={`il-count${stars ? ' bump' : ''}`} title="Stars collected" key={stars}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#FFB400"
                stroke="#0E3B5C"
                strokeWidth="1.6"
                strokeLinejoin="round"
                d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"
              />
            </svg>
            <span>{stars}</span>
          </div>
        </div>
        <div
          className="il-bar"
          role="progressbar"
          aria-label="Loading the island"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
        >
          <div className="il-fill" style={{ width: pct + '%' }} />
          <img className="il-rider" src="/loader/b-red.webp" alt="" style={{ left: pct + '%' }} />
        </div>
        <div className="il-pct">{pct}%</div>
        {!done && (
          <div className="il-fact">
            <span className="il-tag">Did you know?</span>
            <p style={{ opacity: factVisible ? 1 : 0 }}>{FACTS[factIndex]}</p>
          </div>
        )}
        {done && (
          <button className="il-go" type="button" ref={goRef} onClick={enter}>
            Let's explore!
          </button>
        )}
        <p className="il-hint">{hint}</p>
      </section>
    </div>
  );
}
