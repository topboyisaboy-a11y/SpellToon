// Steps of the older games, first half: choosing, matching, joining, sorting and peeking.
import { useRef, useState, useSyncExternalStore } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import { buzz, chime } from '../engine/ehaan/shell/audio/feedback';
import { NOT_THAT } from '../school/content';
import { useLater, useOpening } from '../school/hooks';
import type { StepActions } from '../school/Lesson';
import { capital, shuffle } from './goods';
import {
  EVERY_PLATE, FOODS, PAIRS, PAIRS_DONE, PEEK, PLATE, PLATE_DONE, SAME_PLATE, SHADOW_DONE, SORTED_KINDS, WHOSE_SHADOW,
  everyDone, labelSay, nameSay, outfit,
} from './old';
import type { FoodId, OldStep } from './old';
import { Carry, Pic } from './Parts';

type Props<K extends OldStep['kind']> = StepActions & { step: Extract<OldStep, { kind: K }> };
const vars = (values: Record<string, string | number>) => values as CSSProperties;

/** Three to six pictures: riddles, "find the...", the odd one out and "who am I?". */
export function OneStep({ step, done, tell, voice, win }: Props<'one'>) {
  useOpening(tell, ...step.say);
  const right = step.options[0];
  const [options] = useState(() => shuffle(step.options));
  const [out, setOut] = useState<string[]>([]);
  return (
    <div className="room-board is-old is-spread">
      <div className="spread" data-count={options.length} data-people={!right.label}>
        {options.map((card) => (
          <button
            type="button"
            key={card.picture}
            data-right={card === right}
            aria-label={card.label || 'This one'}
            className={`tile${out.includes(card.picture) ? ' is-out' : ''}${done && card === right ? ' is-right' : ''}`}
            disabled={done || out.includes(card.picture)}
            onClick={() => {
              if (card === right) return win(step.done);
              buzz();
              setOut([...out, card.picture]);
              voice(NOT_THAT, ...step.say);
            }}
          >
            <Pic of={card.picture} />{card.label && <span>{card.label}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ShadowStep({ step, done, tell, voice, win }: Props<'shadow'>) {
  useOpening(tell, WHOSE_SHADOW);
  const [out, setOut] = useState<number[]>([]);
  return (
    <div className="room-board is-old is-shadow">
      <div className={`wall${done ? ' is-lit' : ''}`}><Pic of={outfit(step.outfit)} /></div>
      <div className="people">
        {step.options.map((who) => (
          <Carry
            key={`${who}-${out.includes(who)}`}
            to=".wall"
            data-right={who === step.outfit}
            aria-label="This one"
            className={`tile${out.includes(who) ? ' is-wrong is-out' : ''}${done && who === step.outfit ? ' is-right' : ''}`}
            disabled={done || out.includes(who)}
            onDrop={() => {
              if (who === step.outfit) return win(SHADOW_DONE);
              buzz();
              setOut([...out, who]);
              voice(NOT_THAT, WHOSE_SHADOW);
            }}
          >
            <Pic of={outfit(who)} />
          </Carry>
        ))}
      </div>
    </div>
  );
}

const wide = window.matchMedia('(orientation: landscape)');
const onTurn = (changed: () => void) => {
  wide.addEventListener('change', changed);
  return () => wide.removeEventListener('change', changed);
};

/** Draw a line from each card to its match, or tap one and then the other.
    The two sides stand left and right, or above and below on a wide screen. */
export function LinkStep({ step, done, tell, voice, win }: Props<'link'>) {
  useOpening(tell, step.say);
  const rows = step.pairs.length;
  const [held, setHeld] = useState<number | null>(null);
  const [pen, setPen] = useState<{ x: number; y: number } | null>(null);
  const [joined, setJoined] = useState<number[]>([]);
  const [wrong, setWrong] = useState(-1);
  const board = useRef<HTMLDivElement>(null);
  const isWide = useSyncExternalStore(onTurn, () => wide.matches);
  const middle = (row: number) => ((row + 0.5) / rows) * 100;
  /** The end of a line at one of the cards. */
  const start = (row: number) => (isWide ? { x1: middle(row), y1: 40 } : { x1: 32, y1: middle(row) });
  const end = (row: number) => (isWide ? { x2: middle(row), y2: 60 } : { x2: 68, y2: middle(row) });
  const place = (row: number, side: 1 | 3) => vars({ gridArea: isWide ? `${side} / ${row + 1}` : `${row + 1} / ${side}` });

  function join(left: number, right: number) {
    setHeld(null);
    if (joined.includes(right) || joined.includes(left)) return;
    if (left !== right) {
      buzz();
      setWrong(right);
      return voice(NOT_THAT);
    }
    const next = [...joined, left];
    setJoined(next);
    setWrong(-1);
    chime();
    const { label } = step.pairs[left].b;
    if (next.length === rows) win(step.done);
    else if (label) voice(labelSay(label));
  }
  function draw(e: PointerEvent) {
    if (held === null || !e.buttons) return;
    const box = board.current!.getBoundingClientRect();
    setPen({ x: ((e.clientX - box.left) / box.width) * 100, y: ((e.clientY - box.top) / box.height) * 100 });
  }
  function letGo(e: PointerEvent) {
    if (held === null || !pen) return;
    setPen(null);
    const end = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-end]');
    if (end) join(held, Number(end.dataset.end));
  }

  return (
    <div className={`room-board is-old is-link${step.shadows ? ' is-shadows' : ''}`}>
      <div className={`joining${isWide ? ' is-wide' : ''}`} ref={board} style={vars({ '--rows': rows })} onPointerMove={draw} onPointerUp={letGo} onPointerCancel={() => setPen(null)}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {joined.map((i) => <line key={i} {...start(i)} {...end(step.right.indexOf(i))} />)}
          {held !== null && pen && <line className="is-pen" {...start(held)} x2={pen.x} y2={pen.y} />}
        </svg>
        {step.pairs.map(({ a }, i) => (
          <button
            type="button"
            key={`a${i}`}
            data-start={i}
            aria-label={a.label || 'This one'}
            aria-pressed={held === i}
            className={`tile${joined.includes(i) ? ' is-right' : ''}`}
            style={place(i, 1)}
            disabled={done || joined.includes(i)}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setHeld(i); }}
            onClick={() => setHeld(i)}
          >
            <Pic of={a.picture} />{a.label && <span>{a.label}</span>}
          </button>
        ))}
        {step.right.map((i, row) => {
          const { b } = step.pairs[i];
          return (
            <button
              type="button"
              key={`b${i}-${wrong === i}`}
              data-end={i}
              aria-label={b.label || 'This shadow'}
              className={`tile is-end${b.picture ? '' : ' is-word'}${joined.includes(i) ? ' is-right' : ''}${wrong === i ? ' is-no' : ''}`}
              style={place(row, 3)}
              disabled={done || joined.includes(i)}
              onClick={() => (held === null ? voice(step.say) : join(held, i))}
            >
              {b.picture && <Pic of={b.picture} />}{b.label && <span>{b.label}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Two of each card, face down. */
export function PairsStep({ step, done, tell, voice, win }: Props<'pairs'>) {
  useOpening(tell, PAIRS);
  const [places] = useState(() => shuffle([...step.cards.keys(), ...step.cards.keys()]));
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const later = useLater();

  function turn(place: number) {
    if (open.length === 2) return;
    const now = [...open, place];
    setOpen(now);
    const { label } = step.cards[places[place]];
    if (now.length === 1) return void (label ? voice(labelSay(label)) : undefined);
    if (places[now[0]] !== places[place]) {
      if (label) voice(labelSay(label));
      return void later(() => setOpen([]), 1100);
    }
    const next = [...found, places[place]];
    setFound(next);
    setOpen([]);
    chime();
    if (next.length === step.cards.length) win(PAIRS_DONE);
    else if (label) voice(labelSay(label));
  }

  return (
    <div className="room-board is-old is-pairs">
      <div className="flips" data-count={places.length}>
        {places.map((card, i) => {
          const up = open.includes(i) || found.includes(card);
          return (
            <button type="button" key={i} data-card={card} aria-label={up ? step.cards[card].label || 'A person' : 'A card, face down'} className={`flip${up ? ' is-up' : ''}${found.includes(card) ? ' is-found' : ''}`} disabled={done || up} onClick={() => turn(i)}>
              <span className="flip-front"><Pic of={step.cards[card].picture} /></span>
              <span className="flip-back" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** A food under a cloth of patches. Each tap lifts one patch; the child guesses as soon as they know. */
export function PeekStep({ step, done, tell, voice, win }: Props<'peek'>) {
  useOpening(tell, PEEK);
  const [lifted, setLifted] = useState<number[]>([]);
  const [out, setOut] = useState<FoodId[]>([]);
  return (
    <div className={`room-board is-old is-peek${lifted.length ? '' : ' is-fresh'}`}>
      <div className={`dish${done ? ' is-shown' : ''}`} style={vars({ '--grid': step.grid })}>
        <Pic of={FOODS[step.food].picture} />
        <div className="patches">
          {Array.from({ length: step.grid ** 2 }, (_, i) => (
            <button type="button" key={i} aria-label="Lift this patch" className={`patch${lifted.includes(i) ? ' is-gone' : ''}`} disabled={done || lifted.includes(i)} onClick={() => { chime(); setLifted([...lifted, i]); }} />
          ))}
        </div>
      </div>
      <div className="guesses">
        {step.options.map((id) => (
          <button
            type="button"
            key={id}
            data-right={id === step.food}
            className={`tile${out.includes(id) ? ' is-out' : ''}${done && id === step.food ? ' is-right' : ''}`}
            disabled={done || !lifted.length || out.includes(id)}
            onClick={() => {
              if (id === step.food) return win(FOODS[id].fact);
              buzz();
              setOut([...out, id]);
              voice(NOT_THAT);
            }}
          >
            <Pic of={FOODS[id].picture} /><span>{capital(FOODS[id].name)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Two baskets and one picture at a time. */
export function KindsStep({ step, done, tell, voice, win }: Props<'kinds'>) {
  useOpening(tell, step.say);
  const [sorted, setSorted] = useState(0);
  const [wrong, setWrong] = useState(0);
  const item = step.items[sorted];

  function put(bin: number) {
    if (!item) return;
    if (bin !== item.bin) {
      buzz();
      setWrong(wrong + 1);
      return voice(NOT_THAT);
    }
    chime();
    setSorted(sorted + 1);
    const next = step.items[sorted + 1];
    if (!next) win(SORTED_KINDS);
    else voice(labelSay(next.label));
  }

  const basket = (bin: 0 | 1) => (
    <button type="button" className="bin" data-bin={bin} data-right={item?.bin === bin} disabled={done} onClick={() => put(bin)}>
      <span className="bin-inside">{step.items.slice(0, sorted).filter((i) => i.bin === bin).map((i) => <span key={i.label}><Pic of={i.picture} /></span>)}</span>
      <span className="bin-front"><Pic of={step.bins[bin].picture} /><b>{step.bins[bin].label}</b></span>
    </button>
  );
  return (
    <div className="room-board is-veg is-sort is-kinds">
      {basket(0)}
      <div className="sorting">
        {item && (
          <Carry key={`${sorted}-${wrong}`} to=".bin" className={`loose${wrong ? ' is-again' : ''}`} onDrop={(place) => (place ? put(Number(place.dataset.bin)) : voice(labelSay(item.label), step.say))}>
            <Pic of={item.picture} /><span>{item.label}</span>
          </Carry>
        )}
      </div>
      {basket(1)}
    </div>
  );
}

/** Choose a swallow and a soup. Older children look for every plate they can make. */
export function PlateStep({ step, done, tell, voice, win }: Props<'plate'>) {
  useOpening(tell, step.all ? EVERY_PLATE : PLATE);
  const [swallow, setSwallow] = useState<FoodId | null>(null);
  const [soup, setSoup] = useState<FoodId | null>(null);
  const [made, setMade] = useState<string[]>([]);
  const later = useLater();
  const total = step.swallows.length * step.soups.length;

  function choose(id: FoodId) {
    const a = step.swallows.includes(id) ? id : swallow;
    const b = step.soups.includes(id) ? id : soup;
    if (step.all && swallow && soup) return;
    chime();
    setSwallow(a);
    setSoup(b);
    if (!a || !b) return voice(nameSay(id));
    if (!step.all) return win(PLATE_DONE);
    const meal = `${a}+${b}`;
    // leave the full plate in view for a moment, then clear it for the next one
    later(() => { setSwallow(null); setSoup(null); }, 900);
    if (made.includes(meal)) return voice(SAME_PLATE);
    setMade([...made, meal]);
    if (made.length + 1 === total) win(everyDone(step.swallows.length, step.soups.length));
    else voice(nameSay(id));
  }

  const shelf = (of: FoodId[]) => (
    <div className="shelf-row">
      {of.map((id) => (
        <button type="button" key={id} data-food={id} className="tile" aria-pressed={swallow === id || soup === id} disabled={done} onClick={() => choose(id)}>
          <Pic of={FOODS[id].picture} /><span>{capital(FOODS[id].name)}</span>
        </button>
      ))}
    </div>
  );
  return (
    <div className={`room-board is-old is-plate${step.all ? ' is-every' : ''}`}>
      {step.all ? (
        <ol className="plates-made">
          {Array.from({ length: total }, (_, i) => (
            <li key={i} className={made[i] ? 'is-made' : ''}>{made[i] ? made[i].split('+').map((id) => <Pic key={id} of={FOODS[id as FoodId].picture} />) : i + 1}</li>
          ))}
        </ol>
      ) : (
        <div className={`big-plate${done ? ' is-done' : ''}`}>
          <span>{swallow && <Pic of={FOODS[swallow].picture} />}</span><span>{soup && <Pic of={FOODS[soup].picture} />}</span>
        </div>
      )}
      {shelf(step.swallows)}
      {shelf(step.soups)}
    </div>
  );
}
