// Green Farm, first half: planting, picking, shaking trees and pulling up roots.
import { useRef, useState } from 'react';
import { buzz, chime } from '../engine/ehaan/shell/audio/feedback';
import { Answers } from '../market/money';
import { Carry, Pic } from '../market/Parts';
import { COUNT_AGAIN, NOT_THAT, countSay } from '../school/content';
import { useLater, useOpening } from '../school/hooks';
import type { StepActions } from '../school/Lesson';
import {
  ADD_TREES, DIG, HOW_MANY_FELL, LINE_UP, LINE_UP_DONE, LONGER, LONGEST, LONGEST_DONE, MEASURE, PULL, RIPENS, SHAKE, SHORTEST, SHORTEST_DONE, SOW, WATER,
  added, dayAsk, dayDone, fell, grewAsk, grewDone, hidden, hideSay, longerDone, measured, plotDone, ripeDone, ruleSay,
} from './content';
import type { FarmStep, RootId } from './content';
import { under, vars } from './touch';

export type Props<K extends FarmStep['kind']> = StepActions & { step: Extract<FarmStep, { kind: K }> };
const TOOLS = ['⛏️', 'farm/seed.svg', '💧'];

/** Dig, sow, water: the same number of holes, seeds and drinks. */
export function PlotStep({ step, done, tell, voice, win }: Props<'plot'>) {
  useOpening(tell, DIG);
  const [holes, setHoles] = useState<number[]>(() => Array(step.n).fill(0));
  const job = Math.min(...holes);
  // one touch does one job, so rubbing in the seeds does not also start the watering
  const touchJob = useRef<number | null>(null);

  function work(i: number) {
    if (done || holes[i] !== job || (touchJob.current ?? job) !== job) return;
    const next = holes.map((state, k) => (k === i ? state + 1 : state));
    setHoles(next);
    chime();
    const worked = next.filter((state) => state > job).length;
    if (worked < step.n) voice(countSay(worked));
    else if (job === 2) win(plotDone(step.n));
    else tell(job ? WATER : SOW);
  }

  return (
    <div className="room-board f-board f-plot">
      <div className="f-tools" aria-hidden="true">{TOOLS.map((tool, i) => <span key={tool} className={i === job ? 'is-now' : ''}><Pic of={tool} /></span>)}</div>
      <div className="f-holes" data-n={step.n} onPointerDown={() => { touchJob.current = job; }} onPointerMove={(e) => { const hole = under(e, '[data-hole]'); if (hole) work(Number(hole.dataset.hole)); }}>
        {holes.map((state, i) => (
          <button type="button" key={i} data-hole={i} data-state={state} aria-label={`Hole ${i + 1}`} disabled={done} onClick={() => { work(i); touchJob.current = null; }}>
            <span className="f-soil" />
            {state === 2 && <span className="f-seed"><Pic of="farm/seed.svg" /></span>}
            {state === 3 && <span className="f-sprout"><Pic of="farm/stage-1.svg" /></span>}
          </button>
        ))}
      </div>
    </div>
  );
}

/** A first bar chart: one plant, measured in blocks on four days. */
export function ChartStep({ step, done, tell, win }: Props<'chart'>) {
  const { heights, at } = step;
  const ask = step.ask === 'day' ? dayAsk(at + 1) : grewAsk(at + 1);
  useOpening(tell, ask);
  const right = step.ask === 'day' ? heights[at] : heights[at] - heights[at - 1];
  return (
    <div className="room-board f-board f-chart">
      <div className="f-days" style={vars({ '--most': Math.max(...heights) + 1 })}>
        {heights.map((height, day) => (
          <div key={day} className={day === at || (step.ask === 'grew' && day === at - 1) ? 'is-asked' : ''}>
            <span className="f-stack">{Array.from({ length: height }, (_, i) => <i key={i} className={step.ask === 'grew' && day === at && i >= heights[at - 1] ? 'is-new' : ''} />)}</span>
            <b>Day {day + 1}</b>
          </div>
        ))}
      </div>
      <Answers options={step.options} right={right} label={String} done={done} onRight={() => win(step.ask === 'day' ? dayDone(at + 1, right) : grewDone(right))} onWrong={() => tell(COUNT_AGAIN, ask)} />
    </div>
  );
}

/** Pick only what the rule says. Older children must drop the first rule and follow a new one. */
export function RipeStep({ step, done, tell, voice, win }: Props<'ripe'>) {
  const { fruit, onTree, rules } = step;
  useOpening(tell, ruleSay(fruit, rules[0], true));
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [wrong, setWrong] = useState({ fruit: -1, n: 0 });
  const rule = rules[Math.min(at, rules.length - 1)];
  const fits = (i: number, r = rule) => onTree[i].colour === r.colour && (r.big === undefined || r.big === onTree[i].big);

  function pick(i: number) {
    if (done) return;
    if (!fits(i)) {
      buzz();
      setWrong({ fruit: i, n: wrong.n + 1 });
      return voice(NOT_THAT, ruleSay(fruit, rule, !at));
    }
    const next = [...picked, i];
    setPicked(next);
    chime();
    if (onTree.some((_, k) => fits(k) && !next.includes(k))) return voice(countSay(next.filter((k) => fits(k)).length));
    if (at + 1 === rules.length) return win(ripeDone(fruit, rule));
    setAt(at + 1);
    tell(ripeDone(fruit, rule), ruleSay(fruit, rules[at + 1], false));
  }
  const { files } = RIPENS[fruit];
  return (
    <div className="room-board f-board f-ripe">
      <div className="f-canopy" data-n={onTree.length}>
        {onTree.map((f, i) => (
          <span key={i}>
            {!picked.includes(i) && (
              <Carry key={wrong.fruit === i ? wrong.n : 0} to=".f-basket" data-right={fits(i)} aria-label="Pick this one" disabled={done} className={`${f.big ? '' : 'is-little'}${wrong.fruit === i ? ' is-wrong' : ''}`} onDrop={() => pick(i)}>
                <Pic of={`farm/${files[f.colour]}`} />
              </Carry>
            )}
          </span>
        ))}
      </div>
      <div className="f-basket">
        {/* the sign shows the rule to a child who cannot read or forgets it */}
        <span className={`f-sign${rule.big === false ? ' is-little' : ''}`} key={at}><Pic of={`farm/${files[rule.colour]}`} /></span>
        {picked.map((i) => <span key={i} className={`arrives${onTree[i].big ? '' : ' is-little'}`}><Pic of={`farm/${files[onTree[i].colour]}`} /></span>)}
      </div>
    </div>
  );
}

/** Where fruits hang on a tree, and where they land, in hundredths of the tree. */
const HANG = [[24, 20], [58, 10], [42, 34], [74, 30], [10, 40], [30, 4], [58, 48], [28, 50]];
const land = (i: number, n: number) => {
  const perRow = n > 4 ? 4 : n;
  const row = Math.floor(i / perRow);
  const inRow = Math.min(perRow, n - row * perRow);
  return [50 - (inRow * 24) / 2 + (i % perRow) * 24 + 1, 84 - (n > 4 ? (1 - row) * 17 : 6)];
};

function useFallen(total: number, onAll: () => void) {
  const [fallen, setFallen] = useState(0);
  const later = useLater();
  return [fallen, (many: number) => {
    const next = Math.min(total, fallen + many);
    if (next === fallen) return;
    setFallen(next);
    chime();
    if (next === total) later(onAll, 500);
  }] as const;
}

function Tree({ fruit, n, fallen, onShake, counted, onCount }: { fruit: string; n: number; fallen: number; onShake: () => void; counted: (i: number) => number; onCount: (i: number) => void }) {
  return (
    <div className="f-tree">
      <button type="button" className="f-trunk" key={fallen} data-shaken={fallen} aria-label="Shake the tree" disabled={fallen === n} onClick={onShake}><Pic of="farm/tree.svg" /></button>
      {Array.from({ length: n }, (_, i) => {
        const down = i < fallen;
        const [x, y] = down ? land(i, n) : HANG[i];
        return (
          <button type="button" key={i} data-loose aria-label="Count this one" className={`f-fruit${down ? ' is-down' : ''}`} style={{ left: `${x}%`, top: `${y}%` }} disabled={fallen < n} onClick={() => onCount(i)}>
            <Pic of={`farm/${fruit}.svg`} />{counted(i) > 0 && <b>{counted(i)}</b>}
          </button>
        );
      })}
    </div>
  );
}

/** Tapping a fallen fruit gives it the next number. */
function useCounting(voice: StepActions['voice']) {
  const [order, setOrder] = useState<string[]>([]);
  return {
    numberOf: (id: string) => order.indexOf(id) + 1,
    count: (id: string) => {
      if (order.includes(id)) return;
      setOrder([...order, id]);
      voice(countSay(order.length + 1));
    },
    clear: () => setOrder([]),
  };
}

export function ShakeStep({ step, done, tell, voice, win }: Props<'shake'>) {
  useOpening(tell, SHAKE);
  const [fallen, drop] = useFallen(step.n, () => tell(HOW_MANY_FELL));
  const { numberOf, count, clear } = useCounting(voice);
  const ready = fallen === step.n;
  return (
    <div className="room-board f-board f-shake">
      <div className="f-trees"><Tree fruit={step.fruit} n={step.n} fallen={fallen} onShake={() => drop(Math.ceil(step.n / 3))} counted={(i) => numberOf(`${i}`)} onCount={(i) => count(`${i}`)} /></div>
      <div className={ready ? '' : 'is-waiting'} inert={!ready}>
        <Answers options={step.options} right={step.n} label={String} done={done} onRight={() => win(fell(step.n))} onWrong={() => { clear(); voice(COUNT_AGAIN); }} />
      </div>
    </div>
  );
}

export function AddStep({ step, done, tell, voice, win }: Props<'add'>) {
  useOpening(tell, ADD_TREES);
  const quiet = () => undefined;
  const [left, dropLeft] = useFallen(step.a, quiet);
  const [right, dropRight] = useFallen(step.b, quiet);
  const { numberOf, count, clear } = useCounting(voice);
  const ready = left === step.a && right === step.b;
  return (
    <div className="room-board f-board f-shake">
      <div className="f-trees">
        <Tree fruit={step.fruit} n={step.a} fallen={left} onShake={() => dropLeft(step.a)} counted={(i) => numberOf(`a${i}`)} onCount={(i) => count(`a${i}`)} />
        <span className="f-plus" aria-hidden="true">+</span>
        <Tree fruit={step.fruit} n={step.b} fallen={right} onShake={() => dropRight(step.b)} counted={(i) => numberOf(`b${i}`)} onCount={(i) => count(`b${i}`)} />
      </div>
      <div className={ready ? '' : 'is-waiting'} inert={!ready}>
        <Answers options={step.options} right={step.a + step.b} label={String} done={done} onRight={() => win(added(step.a, step.b))} onWrong={() => { clear(); voice(COUNT_AGAIN); }} />
      </div>
    </div>
  );
}

/** Some are in the basket: how many? Small totals leave empty places as a clue. */
export function HideStep({ step, done, tell, win }: Props<'hide'>) {
  const ask = hideSay(step.total);
  useOpening(tell, ask);
  const out = step.total - step.hidden;
  const clue = step.total <= 6;
  return (
    <div className="room-board f-board f-hide">
      <div className="f-hiding">
        <b className="f-total">{step.total}</b>
        <div className="f-outside" data-many={step.total > 6}>
          {Array.from({ length: clue ? step.total : out }, (_, i) => <span key={i} className={i < out ? '' : 'is-empty'}>{i < out && <Pic of={`farm/${step.fruit}.svg`} />}</span>)}
        </div>
        <div className={`f-secret${done ? ' is-open' : ''}`}>
          {done ? Array.from({ length: step.hidden }, (_, i) => <span key={i} className="arrives"><Pic of={`farm/${step.fruit}.svg`} /></span>) : <b>?</b>}
        </div>
      </div>
      <Answers options={step.options} right={step.hidden} label={String} done={done} onRight={() => win(hidden(step.total, step.hidden))} onWrong={() => tell(NOT_THAT, ask)} />
    </div>
  );
}

/* ---- roots ---- */
const SKIN: Record<RootId, [string, string]> = { carrot: ['#ff9a3d', '#d9661a'], yam: ['#a87446', '#6d4422'], cassava: ['#b9835a', '#7a4d2e'] };
const UNIT = 20;

/** A root with its leaves on top, `size` blocks long. */
function Root({ root, size }: { root: RootId; size: number }) {
  const [skin, edge] = SKIN[root];
  const end = 26 + size * UNIT;
  const body = root === 'carrot' ? `M8 34Q8 26 24 26T40 34Q38 ${end * 0.6} 24 ${end}Q10 ${end * 0.6} 8 34Z` : `M8 38Q8 26 24 26T40 38V${end - 12}Q38 ${end} 24 ${end}T8 ${end - 12}Z`;
  return (
    <svg viewBox={`0 0 48 ${end + 2}`} aria-hidden="true">
      <path d="M24 28C20 14 8 12 6 2 18 4 22 10 24 16 24 8 24 4 26 0 32 8 28 14 27 18 32 8 38 6 44 4 42 14 32 18 26 28Z" fill="#3c9a4a" stroke="#23703a" strokeWidth="1.5" />
      <path d={body} fill={skin} stroke={edge} strokeWidth="2.5" strokeLinejoin="round" />
      {Array.from({ length: Math.floor(size) }, (_, i) => <path key={i} d={`M${i % 2 ? 25 : 12} ${44 + i * UNIT * 0.72}h9`} stroke={edge} strokeWidth="2" strokeLinecap="round" />)}
    </svg>
  );
}

/** Pull them all up, then compare how long they are. */
export function PullStep({ step, done, tell, voice, win }: Props<'pull'>) {
  useOpening(tell, PULL);
  const { sizes, ask } = step;
  const question = { longest: LONGEST, shortest: SHORTEST, order: LINE_UP }[ask];
  const [up, setUp] = useState<number[]>([]);
  const [chosen, setChosen] = useState<number[]>([]);
  const [wrong, setWrong] = useState({ root: -1, n: 0 });
  // where the finger went down, and whether this touch has already pulled something up
  const touch = useRef({ y: 0, down: false, pulled: false });
  const all = up.length === sizes.length;
  const sorted = [...sizes].sort((a, b) => (ask === 'longest' ? b - a : a - b));

  function pull(i: number) {
    if (up.includes(i)) return;
    const next = [...up, i];
    setUp(next);
    touch.current.pulled = true;
    chime();
    if (next.length === sizes.length) tell(question);
    else voice(countSay(next.length));
  }
  function choose(i: number) {
    if (chosen.includes(i)) return;
    if (sizes[i] !== sorted[chosen.length]) {
      buzz();
      setWrong({ root: i, n: wrong.n + 1 });
      return voice(NOT_THAT, question);
    }
    const next = [...chosen, i];
    setChosen(next);
    chime();
    if (ask !== 'order') win(ask === 'longest' ? LONGEST_DONE : SHORTEST_DONE);
    else if (next.length === sizes.length) win(LINE_UP_DONE);
    else voice(countSay(next.length));
  }

  return (
    <div className="room-board f-board f-pull">
      <div className={`f-roots${all ? ' is-all' : ''}`} style={vars({ '--n': sizes.length })}>
        {sizes.map((size, i) => {
          const isUp = up.includes(i);
          return (
            <button
              type="button"
              key={`${i}-${wrong.root === i ? wrong.n : 0}`}
              data-size={size}
              aria-label={isUp ? 'This one' : 'Pull it up'}
              className={`${isUp ? 'is-up' : ''}${wrong.root === i ? ' is-no' : ''}${chosen.includes(i) ? ' is-chosen' : ''}`}
              disabled={done}
              onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); touch.current = { y: e.clientY, down: true, pulled: false }; }}
              onPointerMove={(e) => { if (touch.current.down && touch.current.y - e.clientY > 24) pull(i); }}
              onPointerUp={() => { touch.current.down = false; }}
              onClick={() => { if (touch.current.pulled) touch.current.pulled = false; else if (all) choose(i); else pull(i); }}
            >
              <span className="f-root" style={{ height: `${((28 + size * UNIT) / (28 + 8 * UNIT)) * 66}%` }}><Root root={step.root} size={size} /></span>
              {chosen.includes(i) && ask === 'order' && <b>{chosen.indexOf(i) + 1}</b>}
            </button>
          );
        })}
      </div>
      <div className="f-ground" aria-hidden="true" />
    </div>
  );
}

/** Roots lying on their side, with blocks underneath to measure them. */
export function MeasureStep({ step, done, tell, win }: Props<'measure'>) {
  const { sizes } = step;
  const [a, b] = sizes;
  const ask = b === undefined ? MEASURE : LONGER;
  useOpening(tell, ask);
  return (
    <div className="room-board f-board f-measure">
      <div className="f-lying">
        {sizes.map((size, row) => (
          <svg key={row} viewBox="0 0 208 74" aria-hidden="true">
            <g transform="translate(0 48) rotate(-90)"><svg width="48" height={28 + size * UNIT} overflow="visible"><Root root={step.root} size={size} /></svg></g>
            {Array.from({ length: size }, (_, i) => <rect key={i} x={26 + i * UNIT} y="52" width={UNIT} height="19" rx="3" fill={i % 2 ? '#ffd84d' : '#5bc4f0'} stroke="#0e3b5c" strokeWidth="2" />)}
          </svg>
        ))}
      </div>
      <Answers options={step.options} right={b === undefined ? a : a - b} label={String} done={done} onRight={() => win(b === undefined ? measured(a) : longerDone(a, b))} onWrong={() => tell(COUNT_AGAIN, ask)} />
    </div>
  );
}
