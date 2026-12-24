// The Art Corner: colouring, drawing, tracing, mixing colours and splashing paint.
import { useRef, useState } from 'react';
import type { PointerEvent, ReactNode } from 'react';
import { buzz } from '../engine/ehaan/shell/audio/feedback';
import { vars } from '../farm/touch';
import { Carry, Go, Pic } from '../market/Parts';
import { useLater, useOpening } from '../school/hooks';
import Trace from '../school/Trace';
import {
  DRAWN, LIGHTER, OTHER_COLOR, PAGES, PAINTS, PAINT_FREE, PAINT_NUMBERS, PAINT_SUMS, PALETTE, SHADES, SHADES_DONE, SPLAT, SPLAT_DONE, TRACES, mixDone, mixOf, mixSay, mixTell, paintDone, paintsOf, wantSay,
} from './art';
import type { PaintId } from './art';
import { Marks } from './ArtView';
import { FINISHED } from './content';
import { STAMPS, hang } from './gallery';
import type { Mark, StampId } from './gallery';
import type { Props } from './Parts';
import { hit } from './sound';

/** A row of paint pots. With `numbers`, each pot wears its own number. */
function Pots({ paints, chosen, numbers, onChoose, children }: { paints: (PaintId | 'rainbow')[]; chosen: PaintId | 'rainbow' | null; numbers?: boolean; onChoose: (paint: PaintId | 'rainbow') => void; children?: ReactNode }) {
  return (
    <div className="p-pots" data-n={paints.length}>
      {paints.map((paint, i) => (
        <button type="button" key={paint} data-paint={paint} aria-label={paint} aria-pressed={chosen === paint} className={paint === 'rainbow' ? 'is-rainbow' : ''} style={paint === 'rainbow' ? undefined : { background: PAINTS[paint], color: ['white', 'yellow', 'light yellow', 'light blue', 'pink', 'grey', 'orange'].includes(paint) ? '#0e3b5c' : '#fff' }} onClick={() => onChoose(paint)}>{numbers ? i + 1 : paint === 'white' ? '🧽' : ''}</button>
      ))}
      {children}
    </div>
  );
}

/* ---- colouring book ---- */
export function PaintStep({ step, done, tell, voice, win }: Props<'paint'>) {
  useOpening(tell, step.by === 'free' ? PAINT_FREE : step.by === 'numbers' ? PAINT_NUMBERS : PAINT_SUMS);
  const { areas, lines } = PAGES[step.page];
  const free = step.by === 'free';
  const paints = free ? PALETTE : paintsOf(step.page);
  const [chosen, setChosen] = useState<PaintId>(paints[0]);
  const [filled, setFilled] = useState<(PaintId | null)[]>(() => areas.map(() => null));

  function finish(all: (PaintId | null)[]) {
    hang({ of: 'page', page: step.page, paints: all });
    win(paintDone(step.page));
  }
  function fill(i: number) {
    if (done) return;
    if (!free && chosen !== areas[i].paint) {
      if (filled[i]) return;
      buzz();
      return voice(OTHER_COLOR);
    }
    const next = filled.map((p, j) => (j === i ? chosen : p));
    setFilled(next);
    hit('pot', 0.5, 1 + (i % 6) * 0.12);
    if (!free && next.every(Boolean)) finish(next);
  }
  /** What a place says: its number, or a sum that makes the number. */
  function label(i: number) {
    const n = paints.indexOf(areas[i].paint) + 1;
    if (step.by === 'numbers') return String(n);
    const first = n === 1 ? 1 : 1 + ((i * 3) % (n - 1));
    return `${first}+${n - first}`;
  }

  return (
    <div className={`room-board p-studio is-${step.by}`}>
      <svg className="p-art p-page" viewBox="0 0 120 90" aria-label={PAGES[step.page].name}>
        {areas.map((area, i) => (
          <path key={i} role="button" tabIndex={done ? -1 : 0} aria-label={`Place ${i + 1}`} data-area={i} data-paint={area.paint} data-filled={Boolean(filled[i])} className="p-area" d={area.d} fill={PAINTS[filled[i] ?? 'white']} onClick={() => fill(i)} onKeyDown={(e) => e.key === 'Enter' && fill(i)} />
        ))}
        <path className="p-lines" d={lines} />
        {!free && areas.map((area, i) => !filled[i] && (
          <g key={i} className="p-number" transform={`translate(${area.at.join(' ')})`}>
            {step.by === 'sums' && <rect x="-6" y="-3.4" width="12" height="6.8" rx="3.4" />}
            <text>{label(i)}</text>
          </g>
        ))}
      </svg>
      <div className="p-tools">
        <Pots paints={paints} chosen={chosen} numbers={!free} onChoose={(paint) => { if (paint !== 'rainbow') setChosen(paint); hit('pot', 0.4, 1.5); }}>
          {free && <button type="button" data-paint="white" aria-label="Rub out" aria-pressed={chosen === 'white'} className="p-tool" onClick={() => setChosen('white')}>🧽</button>}
        </Pots>
        {free && <Go label={FINISHED} done={done} disabled={filled.filter(Boolean).length < Math.min(4, areas.length)} onClick={() => finish(filled)} />}
      </div>
    </div>
  );
}

/* ---- drawing board ---- */
const SIZES = [3, 6.5, 13];
const round = (n: number) => Math.round(n * 10) / 10;

export function DrawStep({ step, done, tell, win }: Props<'draw'>) {
  useOpening(tell, step.say);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [paint, setPaint] = useState<PaintId | 'rainbow'>('blue');
  const [size, setSize] = useState(1);
  const [stamp, setStamp] = useState<StampId | null>(null);
  const [stamps, setStamps] = useState(false);
  const [pen, setPen] = useState<Extract<Mark, { on: 'line' }> | null>(null);
  const mirror = step.tool === 'mirror';

  function at(e: PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    return [round(((e.clientX - box.left) / box.width) * 160), round(((e.clientY - box.top) / box.height) * 120)];
  }
  function down(e: PointerEvent<SVGSVGElement>) {
    if (done || pen) return;
    const [x, y] = at(e);
    if (stamp) {
      hit('flute', 0.6, 0.8 + Math.random() * 0.6);
      return setMarks([...marks, { on: 'stamp', stamp, x, y }]);
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    setPen({ on: 'line', paint, size: SIZES[size], dots: [x, y] });
  }
  function move(e: PointerEvent<SVGSVGElement>) {
    if (!pen) return;
    const [x, y] = at(e);
    const [lastX, lastY] = pen.dots.slice(-2);
    // tiny moves are left out, so a long drawing stays quick and small
    if (Math.hypot(x - lastX, y - lastY) < 1.2) return;
    setPen({ ...pen, dots: [...pen.dots, x, y] });
  }
  function up() {
    if (!pen) return;
    setMarks([...marks, pen]);
    setPen(null);
  }
  function choose(next: PaintId | 'rainbow') {
    setPaint(next);
    setStamp(null);
    hit('pot', 0.4, 1.5);
  }

  return (
    <div className="room-board p-studio is-drawing">
      <div className="p-paper">
        <svg className="p-art" viewBox="0 0 160 120" aria-label="Drawing paper" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <rect width="160" height="120" fill="#fff" />
          {step.begin && <path className="p-begin" d={step.begin} />}
          <Marks marks={pen ? [...marks, pen] : marks} mirror={mirror} />
          {mirror && !done && <path className="p-middle" d="M80 2V118" />}
        </svg>
        {step.copy && <svg className="p-copy" viewBox="0 0 100 100" aria-label="Copy this picture">{TRACES[step.copy].strokes.map((d) => <path key={d} d={d} />)}</svg>}
      </div>
      {!done && <div className="p-tools">
        {stamps ? (
          <div className="p-pots is-stamps">
            {(Object.keys(STAMPS) as StampId[]).map((id) => <button type="button" key={id} className="p-tool" aria-label={id} aria-pressed={stamp === id} onClick={() => setStamp(id)}><Pic of={STAMPS[id]} /></button>)}
          </div>
        ) : <Pots paints={[...PALETTE, 'rainbow', 'white']} chosen={stamp ? null : paint} onChoose={choose} />}
        <div className="p-kit">
          <button type="button" className="p-tool" aria-label="Colours or stamps" onClick={() => { setStamps(!stamps); setStamp(stamps ? null : 'flower'); }}><Pic of={stamps ? '🎨' : STAMPS.star} /></button>
          <button type="button" className="p-tool" aria-label="Thick or thin" disabled={stamps} onClick={() => setSize((size + 1) % 3)}><i style={vars({ '--size': `${8 + size * 9}px` })} /></button>
          <button type="button" className="p-tool" aria-label="Undo" disabled={!marks.length} onClick={() => setMarks(marks.slice(0, -1))}>↩️</button>
          <button type="button" className="game-button p-ready" disabled={!marks.length} onClick={() => { hang({ of: 'paper', marks, ...(mirror && { mirror }), ...(step.begin && { begin: step.begin }) }); win(DRAWN); }}>{FINISHED}</button>
        </div>
      </div>}
    </div>
  );
}

export function TraceStep({ step, done, tell, win }: Props<'trace'>) {
  useOpening(tell, step.say);
  return (
    <div className={`room-board p-trace${step.rider ? ' is-trip' : ''}${step.rider === '⛵' ? ' is-sea' : ''}`}>
      <Trace strokes={step.strokes} rider={step.rider} goal={step.goal} fills={step.fills.map(([d, paint]) => [d, PAINTS[paint]])} done={done} onDone={() => win(step.done)} />
    </div>
  );
}

/* ---- playing with colours ---- */
export function MixStep({ step, done, tell, voice, win }: Props<'mix'>) {
  const { want, pots } = step;
  const ask = step.tell ? mixTell(pots[0], pots[1]) : mixSay(want);
  useOpening(tell, ask);
  const later = useLater();
  const [bowl, setBowl] = useState<PaintId[]>([]);
  const made = bowl.length === 2 ? mixOf(bowl[0], bowl[1]) : null;
  const need = pots.filter((p) => pots.some((q) => p !== q && mixOf(p, q)[2] === want));

  function pour(paint: PaintId) {
    const next = [...bowl, paint];
    setBowl(next);
    hit('pot', 0.9, next.length === 1 ? 1 : 1.4);
    if (next.length === 1) return;
    const mix = mixOf(next[0], next[1]);
    later(() => {
      if (mix[2] === want) return win(mixDone(mix));
      voice(mixDone(mix), wantSay(want));
      later(() => setBowl([]), 3000);
    }, 900);
  }
  return (
    <div className="room-board p-mix">
      {!step.tell && <span className="p-want" aria-hidden="true"><i style={{ background: PAINTS[want] }} />?</span>}
      <div className={`p-basin${made ? ' is-mixed' : ''}`}>
        <span className="p-paint">
          {bowl.map((paint, i) => <i key={i} style={{ background: PAINTS[paint] }} />)}
          {made && <b style={{ background: PAINTS[made[2]] }} />}
        </span>
      </div>
      <div className="p-jars" data-n={pots.length}>
        {pots.map((paint) => (
          <Carry key={paint} to=".p-basin" data-right={need.includes(paint) && !bowl.includes(paint)} aria-label={paint} className={`p-jar${bowl.includes(paint) ? ' is-poured' : ''}`} disabled={done || bowl.length === 2 || bowl.includes(paint)} onDrop={() => pour(paint)}>
            <i style={{ background: PAINTS[paint] }} /><span>{paint}</span>
          </Carry>
        ))}
      </div>
    </div>
  );
}

/** One paint from light to dark: 0 is almost white, and 1 is almost black. */
function shade(paint: PaintId, part: number) {
  const n = parseInt(PAINTS[paint].slice(1), 16);
  const rgb = [n >> 16, (n >> 8) & 255, n & 255].map((c) => Math.round(part < 0.5 ? 255 - (255 - c) * (0.3 + part * 1.4) : c * (1 - (part - 0.5) * 1.3)));
  return `rgb(${rgb.join(' ')})`;
}
export function ShadesStep({ step, done, tell, voice, win }: Props<'shades'>) {
  useOpening(tell, SHADES);
  const { count, start, paint } = step;
  const [placed, setPlaced] = useState(0);
  const color = (i: number) => ({ background: shade(paint, i / (count - 1)) });
  function pick(i: number) {
    if (i !== placed) {
      buzz();
      return voice(LIGHTER);
    }
    hit('flute', 1, 1.5 - i * 0.18);
    setPlaced(placed + 1);
    if (placed + 1 === count) win(SHADES_DONE);
  }
  return (
    <div className="room-board p-shades">
      <div className="p-strip">{start.map((_, i) => <span key={i} className={i < placed ? 'is-full' : ''} style={i < placed ? color(i) : undefined} />)}</div>
      <div className="p-drops" data-n={count}>
        {start.map((i) => <button type="button" key={i} data-right={i === placed} aria-label={`Colour ${i + 1}`} className={i < placed ? 'is-used' : ''} style={color(i)} disabled={done || i < placed} onClick={() => pick(i)} />)}
      </div>
    </div>
  );
}

/** A wall to splash. Paints that land on each other mix, just like real ones. */
export function SplatStep({ done, tell, win }: Props<'splat'>) {
  useOpening(tell, SPLAT);
  const wall = useRef<SVGSVGElement>(null);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [paint, setPaint] = useState<PaintId>('yellow');
  function splash(e: PointerEvent<SVGSVGElement>) {
    if (done || marks.length > 80) return;
    const box = wall.current!.getBoundingClientRect();
    const x = round(((e.clientX - box.left) / box.width) * 160), y = round(((e.clientY - box.top) / box.height) * 120);
    hit('pot', 1, 1.7 - y / 120);
    setMarks([...marks, { on: 'splat', paint, x, y, r: round(1.3 + Math.random() * 0.9), turn: Math.round(Math.random() * 360) }]);
  }
  return (
    <div className="room-board p-studio is-splat">
      <svg ref={wall} className="p-art p-page" viewBox="0 0 160 120" aria-label="A wall to paint" onPointerDown={splash}>
        <rect width="160" height="120" fill="#fff" />
        <Marks marks={marks} />
      </svg>
      <div className="p-tools">
        <Pots paints={['yellow', 'red', 'blue', 'pink', 'light blue', 'green']} chosen={paint} onChoose={(p) => { if (p !== 'rainbow') setPaint(p); }} />
        <Go label={FINISHED} done={done} disabled={marks.length < 4} onClick={() => { hang({ of: 'paper', marks }); win(SPLAT_DONE); }} />
      </div>
    </div>
  );
}
