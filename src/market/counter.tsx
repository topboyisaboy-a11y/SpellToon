// Steps of the older games, second half: serving, sharing, fishing, eating, baking, pounding and cutting.
import { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { buzz, chime } from '../engine/ehaan/shell/audio/feedback';
import { COUNT_AGAIN, NOT_THAT, countSay } from '../school/content';
import { useLater, useOpening } from '../school/hooks';
import type { StepActions } from '../school/Lesson';
import { numberSay } from './more';
import {
  CAKE, CUT_YAM, FILL_TRAY, FOODS, HOW_MANY_LEFT, NOT_ASKED, NOT_FAIR, ORDER, ORDER_DONE, POUND, POUND_DONE, ROWS_ASK, TAP_FRIEND, THAT_IS_ENOUGH, TRAY_FULL,
  amount, eatSay, eaten, poundBy, rowsDone, shareSay, shared, yamDone,
} from './old';
import type { Fish, FoodId, OldStep } from './old';
import { Answers } from './money';
import { Carry, Pic } from './Parts';

type Props<K extends OldStep['kind']> = StepActions & { step: Extract<OldStep, { kind: K }> };
const vars = (values: Record<string, string | number>) => values as CSSProperties;
const Piece = ({ of }: { of: FoodId }) => <Pic of={FOODS[of].one!} />;

/** A customer's order, in pictures. Put exactly that on the tray. */
export function TrayStep({ step, done, tell, voice, win }: Props<'tray'>) {
  const spoken = step.order.map(({ food, n }) => amount(food, n));
  useOpening(tell, ORDER, ...spoken);
  const [on, setOn] = useState<FoodId[]>([]);
  const have = (id: FoodId) => on.filter((x) => x === id).length;

  function put(id: FoodId) {
    const wanted = step.order.find((o) => o.food === id);
    if (!wanted || have(id) === wanted.n) {
      buzz();
      return voice(wanted ? THAT_IS_ENOUGH : NOT_ASKED);
    }
    const next = [...on, id];
    setOn(next);
    chime();
    if (step.order.every((o) => next.filter((x) => x === o.food).length === o.n)) win(ORDER_DONE);
    else voice(countSay(have(id) + 1));
  }

  return (
    <div className="room-board is-old is-tray">
      <div className="ticket">
        <span className="guest" aria-hidden="true">{done ? '😋' : '🧑🏾'}</span>
        {step.order.map(({ food, n }) => (
          <span key={food} className={`want${have(food) === n ? ' is-done' : ''}`}><b>{n}</b><Piece of={food} /></span>
        ))}
      </div>
      <div className="serving">{on.map((id, i) => <span key={i} className="arrives"><Piece of={id} /></span>)}</div>
      <div className="shelf-row">
        {step.shelf.map((id) => (
          <Carry key={id} to=".serving" data-food={id} aria-label={FOODS[id].name} className="tile" disabled={done} onDrop={() => put(id)}><Piece of={id} /></Carry>
        ))}
      </div>
    </div>
  );
}

const FRIENDS = ['👧🏾', '👦🏾', '🧒🏾', '👧🏿'];

/** Deal the food out until everyone has the same. */
export function ShareStep({ step, done, tell, voice, win }: Props<'share'>) {
  const ask = shareSay(step.food, step.friends);
  useOpening(tell, ask);
  const [plates, setPlates] = useState<number[]>(() => Array(step.friends).fill(0));
  const left = step.n - plates.reduce((a, b) => a + b, 0);

  function give(friend: number) {
    if (!left) return takeBack(friend);
    const next = plates.map((n, i) => (i === friend ? n + 1 : n));
    setPlates(next);
    chime();
    if (left > 1) return;
    if (next.every((n) => n === next[0])) win(shared(step.food, next[0]));
    else { buzz(); tell(NOT_FAIR); }
  }
  /** Only once everything has been given out, when it was not fair. */
  function takeBack(friend: number) {
    if (plates[friend]) setPlates(plates.map((n, i) => (i === friend ? n - 1 : n)));
  }

  return (
    <div className="room-board is-old is-share">
      <div className="to-share" data-left={left}>
        {Array.from({ length: left }, (_, i) => (
          <Carry key={i} to=".friend" aria-label="Give this one" onDrop={(place) => (place ? give(Number(place.dataset.friend)) : voice(TAP_FRIEND))}><Piece of={step.food} /></Carry>
        ))}
      </div>
      <div className="friends">
        {plates.map((n, i) => (
          <button type="button" key={i} className="friend" data-friend={i} aria-label={`Friend ${i + 1} has ${n}`} disabled={done} onClick={() => give(i)}>
            <span className={`face${done ? ' is-dancing' : ''}`} aria-hidden="true">{FRIENDS[i]}</span>
            <span className="friend-plate">{Array.from({ length: n }, (_, k) => <span key={k} className="arrives"><Piece of={step.food} /></span>)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

const FISH_PAINT = [['#ff9d3c', '#e8602f'], ['#5bc4f0', '#1a5fb4'], ['#ffd84d', '#d99a12'], ['#b79af0', '#6f4bb8']];
const FishBody = ({ fish }: { fish: Fish }) => {
  const [body, fin] = FISH_PAINT[fish.paint];
  return (
    <svg viewBox="0 0 120 76" aria-hidden="true">
      <path d="M88 38 116 14c5 14 5 34 0 48Z" fill={fin} /><path d="M40 14c10-16 30-14 36 2ZM46 62c8 12 20 12 26-2Z" fill={fin} />
      <ellipse cx="50" cy="38" rx="46" ry="28" fill={body} stroke="#0e3b5c" strokeWidth="3.5" />
      <circle cx="21" cy="31" r="6" fill="#fff" /><circle cx="20" cy="31" r="3.2" fill="#0e3b5c" /><path d="M9 45q6 5 12 1" fill="none" stroke="#0e3b5c" strokeWidth="3" strokeLinecap="round" />
      {fish.label && <text x="58" y="50" textAnchor="middle">{fish.label}</text>}
    </svg>
  );
};

export function FishStep({ step, done, tell, voice, win }: Props<'fish'>) {
  useOpening(tell, step.say);
  const [caught, setCaught] = useState<number[]>([]);
  const [wrong, setWrong] = useState({ fish: -1, n: 0 });
  const wanted = step.fish.map((f, i) => ({ ...f, i })).filter((f) => f.right);
  const inOrder = [...wanted].sort((a, b) => Number(a.label) - Number(b.label));

  function pull(i: number) {
    const fish = step.fish[i];
    if (!fish.right || (step.ordered && inOrder[caught.length].i !== i)) {
      buzz();
      setWrong({ fish: i, n: wrong.n + 1 });
      return voice(NOT_THAT);
    }
    const next = [...caught, i];
    setCaught(next);
    chime();
    if (next.length === wanted.length) win(step.done);
    else voice(step.ordered ? numberSay(Number(fish.label)) : countSay(next.length));
  }

  return (
    <div className="room-board is-old is-fish">
      <div className="river">
        {step.fish.map((fish, i) => (
          <span key={i} className="swim" style={vars({ '--i': i })}>
            <button
              type="button"
              key={wrong.fish === i ? wrong.n : 0}
              data-right={fish.right}
              data-number={fish.label}
              aria-label={fish.label ? `Fish ${fish.label}` : fish.big ? 'A big fish' : 'A small fish'}
              className={`a-fish${fish.big ? '' : ' is-small'}${caught.includes(i) ? ' is-caught' : ''}${wrong.fish === i ? ' is-no' : ''}`}
              disabled={done || caught.includes(i)}
              onClick={() => pull(i)}
            >
              <FishBody fish={fish} />
            </button>
          </span>
        ))}
      </div>
      <div className="bucket" aria-label={`${caught.length} caught`}>{caught.map((i) => <span key={i} className={`arrives${step.fish[i].big ? '' : ' is-small'}`}><FishBody fish={step.fish[i]} /></span>)}</div>
    </div>
  );
}

/** Taking away: eat some, then count what is left. */
export function EatStep({ step, done, tell, voice, win }: Props<'eat'>) {
  useOpening(tell, eatSay(step.food, step.n, step.eat));
  const [gone, setGone] = useState<number[]>([]);
  const full = gone.length === step.eat;

  function bite(i: number) {
    if (full) return;
    const next = [...gone, i];
    setGone(next);
    chime();
    if (next.length === step.eat) tell(HOW_MANY_LEFT);
    else voice(countSay(next.length));
  }

  return (
    <div className="room-board is-old is-eat">
      <div className="snack-plate" data-many={step.n > 9}>
        {Array.from({ length: step.n }, (_, i) => (
          <button type="button" key={i} aria-label="Eat this one" className={gone.includes(i) ? 'is-eaten' : ''} disabled={full || gone.includes(i)} onClick={() => bite(i)}><Piece of={step.food} /></button>
        ))}
      </div>
      <div className={full ? '' : 'is-waiting'} inert={!full}>
        <Answers options={step.options} right={step.n - step.eat} label={String} done={done} onRight={() => win(eaten(step.n, step.eat))} onWrong={() => voice(COUNT_AGAIN)} />
      </div>
    </div>
  );
}

/** A baking tray with rows. Each full row is counted on: four, eight, twelve. */
export function RowsStep({ step, done, tell, voice, win }: Props<'rows'>) {
  useOpening(tell, FILL_TRAY);
  const total = step.rows * step.cols;
  const latest = useRef(0);
  const [filled, setFilled] = useState(0);
  const full = filled === total;

  function add() {
    if (latest.current === total) return;
    const n = ++latest.current;
    setFilled(n);
    chime();
    if (n < total) return void (n % step.cols === 0 && voice(numberSay(n)));
    if (step.options) tell(numberSay(n), ROWS_ASK);
    else win(TRAY_FULL);
  }

  return (
    <div className="room-board is-old is-rows">
      <div className="oven-tray" data-rows={step.rows} style={vars({ '--cols': step.cols, '--rows': step.rows })}>
        {Array.from({ length: total }, (_, i) => (
          <button type="button" key={i} aria-label={i < filled ? 'Filled' : 'Put one here'} className={i < filled ? 'is-in' : ''} disabled={i < filled} onClick={add}>{i < filled && <Piece of={step.food} />}</button>
        ))}
      </div>
      {step.options && (
        <div className={full ? '' : 'is-waiting'} inert={!full}>
          <Answers options={step.options} right={total} label={String} done={done} onRight={() => win(rowsDone(step.rows, step.cols))} onWrong={() => voice(NOT_THAT, ROWS_ASK)} />
        </div>
      )}
    </div>
  );
}

export function PoundStep({ step, done, tell, voice, win }: Props<'pound'>) {
  useOpening(tell, step.by === 1 ? POUND : poundBy(step.by));
  const [hits, setHits] = useState(0);
  const smooth = hits / step.times;

  function hit() {
    if (done) return;
    setHits(hits + 1);
    chime();
    if (hits + 1 === step.times) win(POUND_DONE);
    else voice(numberSay((hits + 1) * step.by));
  }

  return (
    <div className="room-board is-old is-pound">
      <button type="button" className="mortar" aria-label="Pound" disabled={done} onClick={hit}>
        <svg viewBox="0 0 200 210" aria-hidden="true">
          <ellipse cx="100" cy="112" rx="78" ry="24" fill="#6d3a14" />
          <ellipse cx="100" cy="113" rx={40 + smooth * 24} ry={12 + smooth * 5} fill="#fff7e2" />
          {[[66, 104], [92, 98], [120, 101], [138, 112], [80, 118], [108, 116]].map(([x, y], i) => <rect key={i} x={x - 12} y={y - 12} width="25" height="21" rx="6" fill="#fff" stroke="#d9c79a" strokeWidth="3" transform={`rotate(${i * 27} ${x} ${y})`} opacity={Math.max(0, 1 - smooth * 1.15)} />)}
          <g key={hits} className={hits ? 'pestle is-down' : 'pestle'}><rect x="90" y="-40" width="20" height="120" rx="9" fill="#e0ad6a" stroke="#0e3b5c" strokeWidth="4" /><rect x="84" y="56" width="32" height="46" rx="13" fill="#c98343" stroke="#0e3b5c" strokeWidth="4" /></g>
          <path d="M22 112c0 40 24 60 52 64l-14 28h80l-14-28c28-4 52-24 52-64 0 13-35 24-78 24s-78-11-78-24Z" fill="#b06a30" stroke="#0e3b5c" strokeWidth="5" strokeLinejoin="round" />
          <path d="M34 146c38 13 94 13 132 0" fill="none" stroke="#7d431a" strokeWidth="5" />
        </svg>
      </button>
      <b className="hits" key={`n${hits}`}>{hits * step.by}</b>
    </div>
  );
}

/** Slices of a round cake, as a path. */
function slice(from: number, to: number) {
  const at = (turn: number) => `${100 + 88 * Math.sin(turn * Math.PI * 2)} ${100 - 88 * Math.cos(turn * Math.PI * 2)}`;
  return `M100 100L${at(from)}A88 88 0 ${to - from > 0.5 ? 1 : 0} 1 ${at(to)}Z`;
}

/** Rub or tap along each dotted line. */
export function CutStep({ step, done, tell, win }: Props<'cut'>) {
  const yam = step.what === 'yam';
  useOpening(tell, yam ? CUT_YAM : CAKE[step.cuts].say);
  const later = useLater();
  const latest = useRef<number[]>([]);
  const [made, setMade] = useState<number[]>([]);

  function cut(i: number) {
    if (latest.current.includes(i)) return;
    latest.current = [...latest.current, i];
    setMade(latest.current);
    chime();
    if (latest.current.length === step.cuts) later(() => win(yam ? yamDone(step.cuts + 1) : CAKE[step.cuts].done), 350);
  }
  const apart = made.length === step.cuts;
  const pieces = yam ? step.cuts + 1 : step.cuts * 2;

  return (
    <div className={`room-board is-old is-cut${apart ? ' is-apart' : ''}`}>
      <div
        className={`to-cut is-${step.what}`}
        onPointerDown={(e) => { if (e.target instanceof Element) e.target.releasePointerCapture?.(e.pointerId); }}
        onPointerMove={(e) => {
          if (e.pointerType === 'mouse' && !e.buttons) return;
          const line = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-line]');
          if (line) cut(Number(line.dataset.line));
        }}
      >
        {yam ? (
          <svg viewBox="0 0 300 120" aria-hidden="true">
            <defs><clipPath id="yam"><path d="M12 62C10 24 60 8 130 12s160 4 160 48-80 50-160 48S14 100 12 62Z" /></clipPath></defs>
            {Array.from({ length: pieces }, (_, i) => {
              const width = 300 / pieces;
              return (
                <g key={i} className="piece" style={{ '--x': `${(i - (pieces - 1) / 2) * 9}px`, '--y': '0px' } as CSSProperties}>
                  <svg x={i * width} width={width} height="120" viewBox={`${i * width} 0 ${width} 120`} overflow="hidden">
                    <g clipPath="url(#yam)"><rect width="300" height="120" fill="#8a5a33" /><path d="M0 34h300M0 62h300M0 88h300" stroke="#6b4323" strokeWidth="5" strokeDasharray="22 13" /></g>
                    {apart && i < pieces - 1 && <rect x={(i + 1) * width - 11} y="16" width="11" height="88" rx="5" fill="#fff7e2" stroke="#d9c79a" strokeWidth="2" />}
                  </svg>
                </g>
              );
            })}
          </svg>
        ) : (
          <svg viewBox="0 0 200 200" aria-hidden="true">
            {Array.from({ length: pieces }, (_, i) => {
              const turn = ((i + 0.5) / pieces) * Math.PI * 2;
              const [a, b] = [i / pieces, (i + 1) / pieces];
              return (
                <g key={i} className="piece" style={{ '--x': `${Math.sin(turn) * 9}px`, '--y': `${-Math.cos(turn) * 9}px` } as CSSProperties}>
                  <path d={slice(a, b)} fill="#ffb3c8" /><path d={slice(a, b)} fill="#fff3dc" transform="translate(18 18) scale(.82)" />
                  {Array.from({ length: 8 / pieces }, (_, k) => {
                    const t = (a + (k + 0.5) / 8) * Math.PI * 2;
                    return <circle key={k} cx={100 + 62 * Math.sin(t)} cy={100 - 62 * Math.cos(t)} r="8" fill="#e8402f" />;
                  })}
                </g>
              );
            })}
          </svg>
        )}
        {Array.from({ length: step.cuts }, (_, i) => (
          <button
            type="button"
            key={i}
            data-line={i}
            aria-label="Cut along this line"
            className={`cut-line${made.includes(i) ? ' is-made' : ''}`}
            style={yam ? { left: `${((i + 1) / pieces) * 100}%` } : { rotate: `${(i * 180) / step.cuts}deg` }}
            disabled={done || made.includes(i)}
            onClick={() => cut(i)}
          />
        ))}
      </div>
    </div>
  );
}
