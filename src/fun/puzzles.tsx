// Fun Park, first part: questions, picture puzzles, shapes, and games for the memory.
import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import { buzz, chime } from '../engine/ehaan/shell/audio/feedback';
import { vars } from '../farm/touch';
import { shuffle } from '../market/goods';
import { Carry, Pic } from '../market/Parts';
import { url } from '../market/url';
import { NOT_THAT } from '../school/content';
import { useLater, useOpening } from '../school/hooks';
import type { StepActions } from '../school/Lesson';
import { PAINTS } from './art';
import {
  COPY, COPY_DONE, CUPS, CUPS_DONE, FIT, INSTRUMENTS, JIGSAW_SAY, LAMPS, LIGHTS, LIGHTS_BACK, LIGHTS_DONE, LISTEN_AGAIN, NOT_HERE, TURN_SAY, WATCH_AGAIN, WHERE_BALL, YOUR_TURN, fitDone,
} from './content';
import type { Show } from './content';
import { Dots, Half, Model, Seeds, Shape } from './Parts';
import type { Props } from './Parts';
import { PHOTOS } from './photos';
import type { PhotoId } from './photos';
import { MODELS } from './shapes';
import { hit, playAll, useQuiet, useStart } from './sound';

/** Sounds to listen to. Each hit also shows as a bar: a tall one is loud, and a high one is high. */
function Listen({ show }: { show: Extract<Show, { sound: unknown }> }) {
  const later = useLater();
  const quiet = useQuiet();
  const [heard, setHeard] = useState(0);
  const [busy, setBusy] = useState(true);
  function play() {
    setBusy(true);
    setHeard(0);
    later(() => setBusy(false), playAll(later, show.sound, show.beat, (i) => setHeard(i + 1)));
  }
  useStart(() => quiet(play));
  return (
    <button type="button" className={`p-listen${busy ? ' is-busy' : ''}`} aria-label="Play it again" disabled={busy} onClick={play}>
      <span className="p-ear" aria-hidden="true">👂🏾</span>
      <span className="p-bars" aria-hidden="true">{show.sound.map((h, i) => <i key={i} className={i < heard ? 'is-on' : ''} style={vars({ '--tall': `${20 + Math.min(h.loud ?? 1, 1.3) * 26}%`, '--up': `${((h.high ?? 1) - 1) * 70}%`, '--gap': i && h.at - show.sound[i - 1].at > 1.6 ? '9%' : '0%' })} />)}</span>
      <b>{busy ? 'Listen…' : 'Again'}</b>
    </button>
  );
}

function Shown({ show, done }: { show: Show; done: boolean }) {
  if ('row' in show) return <div className="p-row" data-n={show.row.length}>{show.row.map((p, i) => <Pic key={i} of={p} />)}{show.row.length > 1 && <span className="p-what">?</span>}</div>;
  if ('half' in show) return done ? <div className="p-whole"><Pic of={show.half} /></div> : <Half of={show.half} side="left" />;
  if ('model' in show) return <Model id={show.model} />;
  if ('score' in show) return <div className="p-score"><Pic of="fun/shirt-green.svg" /><b>{show.score[0]}</b><i>:</i><b>{show.score[1]}</b><Pic of="fun/shirt-red.svg" /></div>;
  if ('seeds' in show) return <div className="p-hole is-large"><Seeds n={show.seeds} /></div>;
  if ('sound' in show) return <Listen show={show} />;
  return <strong className="p-text">{show.text}</strong>;
}

/** A question with something to look at or listen to, and two to four answers. */
export function QuizStep({ step, done, tell, voice, win }: Props<'quiz'>) {
  useOpening(tell, ...step.say);
  const [out, setOut] = useState<number[]>([]);
  return (
    <div className="room-board p-quiz">
      {step.show && <div className="p-shown">{<Shown show={step.show} done={done} />}</div>}
      <div className="p-answers" data-n={step.options.length}>
        {step.options.map((o, i) => (
          <button
            type="button" key={i} data-right={o.right} aria-label={o.label || (o.seeds ? `${o.seeds} seeds` : `Answer ${i + 1}`)}
            className={`tile${out.includes(i) ? ' is-out' : ''}${done && o.right ? ' is-right' : ''}${!o.picture && !o.seeds && !o.paint ? ' is-number' : ''}`}
            disabled={done || out.includes(i)}
            onClick={() => {
              if (o.right) return win(...step.done);
              buzz();
              setOut([...out, i]);
              voice(NOT_THAT, ...(step.show && 'sound' in step.show ? [] : step.say));
            }}
          >
            {o.paint && <span className="p-blob" style={{ background: PAINTS[o.paint] }} />}
            {o.seeds && <span className="p-hole"><Seeds n={o.seeds} /></span>}
            {o.picture && (o.side ? <Half of={o.picture} side={o.side} /> : <Pic of={o.picture} />)}
            {o.label && <span>{o.label}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---- picture puzzle ---- */
const W = 400, H = 300;
/** The outline of one piece. Pieces that touch share a knob, so they really fit together. */
function piece(col: number, row: number, cols: number, rows: number) {
  const w = W / cols, h = H / rows, k = Math.min(w, h) * 0.2, x = col * w, y = row * h;
  // a knob goes out on one piece and in on its neighbour
  const side = (c: number, r: number, inside: boolean) => (inside ? ((c + r) % 2 ? 1 : -1) : 0);
  const top = side(col, row, row > 0), right = -side(col + 1, row, col + 1 < cols), bottom = -side(col, row + 1, row + 1 < rows), left = side(col, row, col > 0);
  const across = (from: number, to: number, at: number, out: number) => {
    const mid = (from + to) / 2, d = Math.sign(to - from) * k * 0.7;
    return out ? `L${mid - d * 0.7} ${at}C${mid - d * 2} ${at + out * k * 1.25} ${mid + d * 2} ${at + out * k * 1.25} ${mid + d * 0.7} ${at}L${to} ${at}` : `L${to} ${at}`;
  };
  const down = (from: number, to: number, at: number, out: number) => {
    const mid = (from + to) / 2, d = Math.sign(to - from) * k * 0.7;
    return out ? `L${at} ${mid - d * 0.7}C${at + out * k * 1.25} ${mid - d * 2} ${at + out * k * 1.25} ${mid + d * 2} ${at} ${mid + d * 0.7}L${at} ${to}` : `L${at} ${to}`;
  };
  return { d: `M${x} ${y}${across(x, x + w, y, -top)}${down(y, y + h, x + w, right)}${across(x + w, x, y + h, bottom)}${down(y + h, y, x, -left)}Z`, x: x - k, y: y - k, w: w + 2 * k, h: h + 2 * k };
}

function Piece({ photo, n, cols, rows }: { photo: PhotoId; n: number; cols: number; rows: number }) {
  const id = useId();
  const p = piece(n % cols, Math.floor(n / cols), cols, rows);
  return (
    <svg className="p-piece" viewBox={`${p.x} ${p.y} ${p.w} ${p.h}`} style={vars({ '--x': `${(p.x / W) * 100}%`, '--y': `${(p.y / H) * 100}%`, '--w': `${(p.w / W) * 100}%`, '--ratio': p.w / p.h })} aria-hidden="true">
      <clipPath id={id}><path d={p.d} /></clipPath>
      <image href={url(PHOTOS[photo].file)} width={W} height={H} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id})`} />
      <path d={p.d} className="p-edge" />
    </svg>
  );
}

export function JigsawStep({ step, done, tell, voice, win }: Props<'jigsaw'>) {
  useOpening(tell, JIGSAW_SAY);
  const { photo, cols, rows } = step;
  const [held, setHeld] = useState<number | null>(null);
  const [placed, setPlaced] = useState<number[]>([]);
  const [wrong, setWrong] = useState({ piece: -1, n: 0 });

  function put(n: number, slot: number) {
    setHeld(null);
    if (n !== slot) {
      buzz();
      setWrong({ piece: n, n: wrong.n + 1 });
      return voice(NOT_THAT);
    }
    const next = [...placed, n];
    setPlaced(next);
    if (next.length === cols * rows) win(PHOTOS[photo].fact);
    else chime();
  }

  return (
    <div className="room-board p-jigsaw" data-n={cols * rows}>
      <div className={`p-frame${done ? ' is-whole' : ''}`}>
        {step.help && !done && <img className="p-ghost" src={url(PHOTOS[photo].file)} alt="" draggable={false} />}
        {placed.map((n) => <Piece key={n} photo={photo} n={n} cols={cols} rows={rows} />)}
        {done ? <img className="p-photo" src={url(PHOTOS[photo].file)} alt="" /> : (
          <div className="p-slots" style={vars({ '--cols': cols, '--rows': rows })}>
            {Array.from({ length: cols * rows }, (_, i) => <button type="button" key={i} className="p-slot" data-slot={i} data-right={held === i} aria-label={`Place ${i + 1}`} disabled={placed.includes(i)} onClick={() => (held === null ? voice(JIGSAW_SAY) : put(held, i))} />)}
          </div>
        )}
      </div>
      {!done && (
        <div className="p-tray">
          {step.start.filter((n) => !placed.includes(n)).map((n) => (
            <Carry key={`${n}-${wrong.piece === n ? wrong.n : 0}`} to=".p-slot" data-piece={n} aria-label="A piece" aria-pressed={held === n} className={wrong.piece === n ? 'is-wrong' : ''} onDrop={(slot) => (slot ? put(n, Number(slot.dataset.slot)) : setHeld(n))}>
              <Piece photo={photo} n={n} cols={cols} rows={rows} />
            </Carry>
          ))}
        </div>
      )}
    </div>
  );
}

/** Every square is in its place, but some are the wrong way round. */
export function TurnStep({ step, done, tell, win }: Props<'turn'>) {
  useOpening(tell, TURN_SAY);
  const { photo, cols, rows } = step;
  const [turns, setTurns] = useState(step.start);
  function turn(i: number) {
    const next = turns.map((t, j) => (j === i ? t + 1 : t));
    setTurns(next);
    if (next.every((t) => t % 4 === 0)) win(PHOTOS[photo].fact);
    else if (next[i] % 4 === 0) chime();
    else hit('pot', 0.4, 1.4);
  }
  return (
    <div className="room-board p-turning">
      <div className="p-turns" style={vars({ '--cols': cols, '--rows': rows })}>
        {turns.map((t, i) => (
          <button type="button" key={i} data-turns={t % 4} aria-label="Turn this piece" disabled={done} onClick={() => turn(i)}>
            <span style={{ transform: `rotate(${t * 90}deg)` }}><img src={url(PHOTOS[photo].file)} alt="" draggable={false} style={vars({ '--c': i % cols, '--r': Math.floor(i / cols) })} /></span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---- shapes ---- */
export function FitStep({ step, done, tell, voice, win }: Props<'fit'>) {
  useOpening(tell, FIT);
  const { parts } = MODELS[step.model];
  const [held, setHeld] = useState<number | null>(null);
  const [filled, setFilled] = useState<number[]>([]);
  const [used, setUsed] = useState<number[]>([]);
  const [wrong, setWrong] = useState({ part: -1, n: 0 });
  // two windows are the same, so either one fits in either place
  const key = (i: number) => `${parts[i].shape}-${parts[i].w}-${parts[i].h}`;

  function put(part: number, gap: number) {
    setHeld(null);
    if (key(part) !== key(gap)) {
      buzz();
      setWrong({ part, n: wrong.n + 1 });
      return voice(NOT_THAT);
    }
    const next = [...filled, gap];
    setFilled(next);
    setUsed([...used, part]);
    if (next.length === parts.length) win(fitDone(step.model));
    else chime();
  }

  return (
    <div className="room-board p-fit" data-n={parts.length}>
      <div className={`p-plan${done ? ' is-dancing' : ''}`}>
        <Model id={step.model} has={(i) => filled.includes(i)} />
        {parts.map((p, i) => (
          <button
            type="button" key={i} className="p-gap" data-gap={i} data-key={key(i)} data-right={held !== null && key(held) === key(i)} aria-label="A place" disabled={filled.includes(i)}
            style={vars({ '--x': `${((p.x + p.w / 2 + 2) / 124) * 100}%`, '--y': `${((p.y + p.h / 2 + 2) / 94) * 100}%`, '--w': `${(p.w / 124) * 100}%`, '--h': `${(p.h / 94) * 100}%` })}
            onClick={() => (held === null ? voice(FIT) : put(held, i))}
          />
        ))}
      </div>
      {!done && (
        <div className="p-tray">
          {step.start.filter((i) => !used.includes(i)).map((i) => {
            const p = parts[i], size = Math.max(p.w, p.h, 24);
            return (
              <Carry key={`${i}-${wrong.part === i ? wrong.n : 0}`} to={`.p-gap[data-key="${key(i)}"]:not(:disabled)`} data-part={i} aria-label={p.shape} aria-pressed={held === i} className={wrong.part === i ? 'is-wrong' : ''} onDrop={(gap) => (gap ? put(i, Number(gap.dataset.gap)) : setHeld(i))}>
                <svg viewBox={`${p.x + p.w / 2 - size / 2 - 2} ${p.y + p.h / 2 - size / 2 - 2} ${size + 4} ${size + 4}`} className="p-model" aria-hidden="true"><Shape part={p} /></svg>
              </Carry>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---- copy the lights, copy the beat ---- */
interface EchoProps extends StepActions {
  className: string;
  rounds: number[][];
  back: boolean;
  beat: number;
  say: string;
  again: string;
  won: string;
  pads: { label: string; face: ReactNode }[];
  sound: (pad: number) => void;
}

/** Something plays, and the child plays it back. Every round is one step longer. */
function Echo({ className, rounds, back, beat, say, again, won, pads, sound, done, tell, voice, win }: EchoProps) {
  useOpening(tell, say);
  const later = useLater();
  const quiet = useQuiet();
  const [round, setRound] = useState(0);
  const [at, setAt] = useState(0);
  const [mine, setMine] = useState(false);
  const [lit, setLit] = useState({ pad: -1, n: 0 });
  const order = back ? [...rounds[round]].reverse() : rounds[round];

  function flash(pad: number) {
    sound(pad);
    setLit(({ n }) => ({ pad, n: n + 1 }));
    later(() => setLit((now) => (now.pad === pad ? { ...now, pad: -1 } : now)), beat * 0.6);
  }
  function show(r: number) {
    setMine(false);
    setAt(0);
    quiet(() => {
      rounds[r].forEach((pad, i) => later(() => flash(pad), i * beat));
      later(() => { setMine(true); voice(YOUR_TURN); }, rounds[r].length * beat + 150);
    });
  }
  useStart(() => show(0));

  function tap(pad: number) {
    flash(pad);
    if (pad !== order[at]) {
      buzz();
      voice(again);
      return show(round);
    }
    if (at + 1 < order.length) return setAt(at + 1);
    if (round + 1 === rounds.length) return win(won);
    setMine(false);
    later(() => { chime(); setRound(round + 1); show(round + 1); }, 500);
  }

  return (
    <div className={`room-board p-echo ${className}${mine && !done ? ' is-mine' : ''}`}>
      <Dots of={rounds.length} at={done ? rounds.length : round} />
      <div className="p-pads" data-n={pads.length}>
        {pads.map(({ label, face }, i) => (
          <button type="button" key={i} aria-label={label} data-pad={i} data-right={mine && order[at] === i} className={`p-pad${lit.pad === i ? ' is-lit' : ''}`} disabled={!mine || done} onClick={() => tap(i)}>{face}</button>
        ))}
      </div>
      <p className="p-note">{done ? '🎉' : mine ? <><b>Your turn!</b> {back ? '⬅️' : ''} {at} of {order.length}</> : <>👀 Watch…</>}</p>
    </div>
  );
}

const NOTES = [0.7, 0.9, 1.15, 1.45];
export const LightsStep = ({ step, ...rest }: Props<'lights'>) => (
  <Echo {...rest} className="is-lights" rounds={step.rounds.map((r) => r.map((lamp) => LAMPS.indexOf(lamp)))} back={step.back} beat={850} say={step.back ? LIGHTS_BACK : LIGHTS} again={WATCH_AGAIN} won={LIGHTS_DONE}
    pads={LAMPS.map((lamp) => ({ label: lamp, face: <i data-lamp={lamp} /> }))} sound={(i) => hit('flute', 1, NOTES[i])} />
);
export const CopyStep = ({ step, ...rest }: Props<'copy'>) => (
  <Echo {...rest} className="is-band" rounds={step.rounds} back={false} beat={620} say={COPY} again={LISTEN_AGAIN} won={COPY_DONE}
    pads={step.pads.map((id) => ({ label: INSTRUMENTS[id].name, face: <Pic of={INSTRUMENTS[id].picture} /> }))} sound={(i) => hit(step.pads[i])} />
);

/** Three bowls move around. Only one hides the ball. */
export function CupsStep({ step, done, tell, voice, win }: Props<'cups'>) {
  useOpening(tell, CUPS);
  const later = useLater();
  const quiet = useQuiet();
  const [round, setRound] = useState(0);
  const [ball, setBall] = useState(() => Math.floor(Math.random() * 3));
  /** The place where each bowl stands now. */
  const [places, setPlaces] = useState([0, 1, 2]);
  const [open, setOpen] = useState<number[]>([]);
  const [ready, setReady] = useState(false);

  function start(under: number) {
    setReady(false);
    setOpen([under]);
    quiet(() => {
      later(() => setOpen([]), 500);
      const from = 1100;
      let now = places;
      for (let i = 0; i < step.swaps; i++) {
        // the ball moves at least every second time, so guessing does not help
        const [a, b] = i % 2 ? shuffle([0, 1, 2]).slice(0, 2) : [under, shuffle([0, 1, 2].filter((c) => c !== under))[0]];
        now = now.map((p, c) => (c === a ? now[b] : c === b ? now[a] : p));
        const next = now;
        later(() => { setPlaces(next); hit('pot', 0.4, 1.2); }, from + i * step.speed);
      }
      later(() => { setReady(true); voice(WHERE_BALL); }, from + step.swaps * step.speed + 150);
    });
  }
  useStart(() => start(ball));

  function pick(bowl: number) {
    setReady(false);
    if (bowl !== ball) {
      buzz();
      setOpen([bowl, ball]);
      voice(NOT_HERE);
      return later(() => start(ball), 1500);
    }
    setOpen([bowl]);
    if (round + 1 === step.rounds) return win(CUPS_DONE);
    chime();
    setRound(round + 1);
    later(() => {
      const next = Math.floor(Math.random() * 3);
      setBall(next);
      start(next);
    }, 1300);
  }

  return (
    <div className="room-board p-cups">
      <Dots of={step.rounds} at={done ? step.rounds : round} />
      <div className="p-table" style={vars({ '--speed': `${step.speed * 0.8}ms` })}>
        <span className="p-ball" style={vars({ '--at': places[ball] })}><Pic of="fun/soccer_ball.webp" /></span>
        {places.map((place, bowl) => (
          <button type="button" key={bowl} className={`p-bowl${open.includes(bowl) ? ' is-open' : ''}`} style={vars({ '--at': place })} data-right={ready && bowl === ball} aria-label="A bowl" disabled={!ready || done} onClick={() => pick(bowl)}><Pic of="fun/bowl.svg" /></button>
        ))}
      </div>
    </div>
  );
}
