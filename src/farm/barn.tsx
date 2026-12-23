// Green Farm, second half: cutting fruit, finding where things grow, leading the goat and feeding the animals.
import { useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { buzz, chime } from '../engine/ehaan/shell/audio/feedback';
import { Answers } from '../market/money';
import { Carry, Pic } from '../market/Parts';
import { COUNT_AGAIN, NOT_THAT, countSay } from '../school/content';
import { useLater, useOpening } from '../school/hooks';
import {
  ANIMALS, A_SURPRISE, BUMP, FEED, FEEDS, FEED_DONE, FRUITS, FULL, GOAT_HOME, GUESSED, LEGS_ASK, MAZE, NOT_HOME, NOT_MY_FOOD, PLACE, PLACE_DONE, PLAN, PUT_HERE, SPOTS, YOU_KNEW,
  cutSay, feedSay, guessSay, legsDone,
} from './content';
import type { FeedId, FruitId, Spot, Way } from './content';
import type { Props } from './field';
import { under, vars } from './touch';

/** Guess, then cut the fruit open and see. Every guess is welcome. */
export function SliceStep({ step, done, tell, win }: Props<'slice'>) {
  const { fruit, guess } = step;
  useOpening(tell, guess ? guessSay(fruit) : cutSay(fruit));
  const [guessed, setGuessed] = useState<FruitId | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const ready = !guess || guessed !== null;

  function cut() {
    if (done || !ready) return;
    start.current = null;
    win(...(guess ? [guessed === fruit ? YOU_KNEW : A_SURPRISE] : []), FRUITS[fruit].look);
  }
  function swipe(e: PointerEvent) {
    if (start.current && Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 60) cut();
  }

  return (
    <div className={`room-board f-board f-slice${guess ? ' has-guess' : ''}`}>
      <button
        type="button"
        className={`f-cutting${done ? ' is-open' : ''}`}
        aria-label={done ? 'The inside' : 'Cut it open'}
        disabled={done || !ready}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); start.current = { x: e.clientX, y: e.clientY }; }}
        onPointerMove={swipe}
        onPointerUp={() => { start.current = null; }}
        onClick={cut}
      >
        {done ? <Pic of={`farm/${FRUITS[fruit].inside}`} /> : <><Pic of={`farm/${fruit}.svg`} />{ready && <span className="f-swipe" aria-hidden="true">👆🏾</span>}</>}
      </button>
      {guess && (
        <div className="f-guesses">
          {guess.map((id) => (
            <button type="button" key={id} data-right={id === fruit} aria-label="It looks like this" aria-pressed={guessed === id} className={`tile${done && id === fruit ? ' is-right' : ''}`} disabled={done} onClick={() => { chime(); setGuessed(id); tell(GUESSED); }}>
              <Pic of={`farm/${FRUITS[id].inside}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** One picture at a time goes on the tree, on the ground or under it. */
export function PlaceStep({ step, done, tell, voice, win }: Props<'place'>) {
  useOpening(tell, PLACE);
  const [placed, setPlaced] = useState(0);
  const [wrong, setWrong] = useState(0);
  const item = step.items[placed];

  function put(spot: Spot) {
    if (!item) return;
    if (spot !== item.spot) {
      buzz();
      setWrong(wrong + 1);
      return voice(NOT_THAT);
    }
    chime();
    setPlaced(placed + 1);
    if (placed + 1 === step.items.length) win(PLACE_DONE);
    else voice(item.say);
  }

  return (
    <div className="room-board f-board f-place">
      <div className="f-holding">
        {item && (
          <Carry key={`${placed}-${wrong}`} to=".f-spot" className={wrong ? 'is-wrong' : 'arrives'} onDrop={(spot) => (spot ? put(spot.dataset.spot as Spot) : voice(`${item.label}.`, PUT_HERE))}>
            <Pic of={item.picture} /><b>{item.label}</b>
          </Carry>
        )}
      </div>
      <div className="f-spots" style={vars({ '--n': step.spots.length })}>
        {step.spots.map((spot) => (
          <button type="button" key={spot} className="f-spot" data-spot={spot} data-right={item?.spot === spot} disabled={done} onClick={() => put(spot)}>
            <Pic of={SPOTS[spot].picture} /><b>{SPOTS[spot].label}</b>
            <span>{step.items.slice(0, placed).filter((i) => i.spot === spot).map((i) => <span key={i.label} className="arrives"><Pic of={i.picture} /></span>)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

const WAYS: Record<Way, [number, number, string]> = { left: [-1, 0, '⬅'], up: [0, -1, '⬆'], down: [0, 1, '⬇'], right: [1, 0, '➡'] };
const LONGEST_PLAN = 12;
type Spot2 = { x: number; y: number };

/** Lead the goat with a finger, or plan the whole way with arrows first and then watch. */
export function MazeStep({ step, done, tell, voice, win }: Props<'maze'>) {
  const { map, plan } = step;
  useOpening(tell, plan ? PLAN : MAZE);
  const find = (mark: string): Spot2 => { const y = map.findIndex((row) => row.includes(mark)); return { x: map[y].indexOf(mark), y }; };
  const open = ({ x, y }: Spot2) => (map[y]?.[x] ?? '#') !== '#';
  const isHome = ({ x, y }: Spot2) => map[y][x] === 'H';
  const [goat, setGoat] = useState(() => find('S'));
  const [trail, setTrail] = useState<string[]>([]);
  const [moves, setMoves] = useState<Way[]>([]);
  const [walking, setWalking] = useState(-1);
  const [bumps, setBumps] = useState(0);
  const later = useLater();
  const live = useRef(goat);
  const leading = useRef(false);

  function stand(at: Spot2) {
    setTrail((old) => [...old, `${live.current.x},${live.current.y}`]);
    live.current = at;
    setGoat(at);
  }
  /** Walks in a straight line as far as `to`, if nothing is in the way. */
  function lead(to: Spot2) {
    const { x, y } = live.current;
    if (plan || done || isHome(live.current) || (to.x === x) === (to.y === y)) return;
    const step1 = { x: Math.sign(to.x - x), y: Math.sign(to.y - y) };
    const line: Spot2[] = [];
    for (let at = { x: x + step1.x, y: y + step1.y }; ; at = { x: at.x + step1.x, y: at.y + step1.y }) {
      if (!open(at)) return;
      line.push(at);
      if (at.x === to.x && at.y === to.y) break;
    }
    line.forEach(stand);
    if (line.some(isHome)) win(GOAT_HOME);
  }
  const cellOf = (cell: HTMLElement): Spot2 => ({ x: Number(cell.dataset.x), y: Number(cell.dataset.y) });

  function walk(i: number) {
    if (i === moves.length) {
      setWalking(-1);
      buzz();
      tell(NOT_HOME);
      return void later(restart, 900);
    }
    const [dx, dy] = WAYS[moves[i]];
    const to = { x: live.current.x + dx, y: live.current.y + dy };
    setWalking(i);
    if (!open(to)) {
      buzz();
      setBumps((n) => n + 1);
      tell(BUMP);
      return void later(() => { setMoves(moves.slice(0, i)); restart(); }, 1100);
    }
    stand(to);
    chime();
    if (isHome(to)) return win(GOAT_HOME);
    later(() => walk(i + 1), 420);
  }
  function restart() {
    live.current = find('S');
    setGoat(live.current);
    setTrail([]);
    setWalking(-1);
  }

  const busy = walking >= 0 || done;
  return (
    <div className={`room-board f-board f-maze${plan ? ' is-plan' : ''}`}>
      <div
        className="f-grid"
        onPointerDown={(e) => { const cell = under(e, '[data-x]'); leading.current = !!cell && cellOf(cell).x === goat.x && cellOf(cell).y === goat.y; }}
        onPointerMove={(e) => { if (!leading.current) return; const cell = under(e, '[data-x]'); if (cell) lead(cellOf(cell)); }}
        onPointerUp={() => { leading.current = false; }}
        onPointerCancel={() => { leading.current = false; }}
        onClick={(e) => { const cell = (e.target as Element).closest<HTMLElement>('[data-x]'); if (cell) lead(cellOf(cell)); }}
      >
        {map.flatMap((row, y) => [...row].map((mark, x) => (
          <span key={`${x},${y}`} data-x={x} data-y={y} data-mark={mark} className={trail.includes(`${x},${y}`) ? 'is-walked' : ''}>
            {mark === '#' && <Pic of="farm/bush.svg" />}{mark === 'H' && <Pic of="farm/hut.webp" />}
          </span>
        )))}
        <span className="f-goat" style={vars({ '--x': goat.x, '--y': goat.y })}><span key={bumps} className={bumps ? 'is-bumped' : ''}><Pic of="farm/goat.webp" /></span></span>
      </div>
      {plan && (
        <div className="f-planner">
          <div className="f-moves">
            {moves.map((way, i) => <button type="button" key={i} data-loose className={walking === i ? 'is-now' : ''} aria-label={`Take out ${way}`} disabled={busy} onClick={() => setMoves(moves.filter((_, k) => k !== i))}>{WAYS[way][2]}</button>)}
          </div>
          <div className="f-arrows">
            {(Object.keys(WAYS) as Way[]).map((way) => (
              <button type="button" key={way} data-way={way} aria-label={way} disabled={busy || moves.length === LONGEST_PLAN} onClick={() => { chime(); setMoves([...moves, way]); }}>{WAYS[way][2]}</button>
            ))}
            <button type="button" className="f-go" disabled={busy || !moves.length} onClick={() => { voice(); walk(0); }}>Go!</button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Each animal asks for a number of its own food. */
export function FeedStep({ step, done, tell, voice, win }: Props<'feed'>) {
  const { hungry, shelf } = step;
  useOpening(tell, FEED, ...hungry.map(feedSay));
  const [eaten, setEaten] = useState<number[]>(() => hungry.map(() => 0));
  const [held, setHeld] = useState<FeedId | null>(null);
  const [no, setNo] = useState({ animal: -1, n: 0 });

  function give(i: number, feed: FeedId | null) {
    if (done) return;
    if (!feed) return voice(feedSay(hungry[i]));
    if (feed !== hungry[i].feed || eaten[i] === hungry[i].n) {
      buzz();
      setNo({ animal: i, n: no.n + 1 });
      return voice(feed === hungry[i].feed ? FULL : NOT_MY_FOOD);
    }
    const next = eaten.map((n, k) => (k === i ? n + 1 : n));
    setEaten(next);
    chime();
    if (next.every((n, k) => n === hungry[k].n)) win(FEED_DONE);
    else if (next[i] === hungry[i].n) voice(FULL);
    else voice(countSay(next[i]));
  }

  return (
    <div className="room-board f-board f-feed">
      <div className="f-hungry">
        {hungry.map(({ animal, feed, n }, i) => (
          <button type="button" key={animal} className={`f-eater${eaten[i] === n ? ' is-full' : ''}`} data-eater={i} data-feed={feed} data-n={n} aria-label={feedSay(hungry[i])} disabled={done} onClick={() => give(i, held)}>
            <span className="f-wish"><b>{n}</b><Pic of={`farm/${FEEDS[feed].file}`} /></span>
            <span key={no.animal === i ? no.n : 0} className={`f-animal${no.animal === i ? ' is-no' : ''}${done ? ' is-happy' : ''}`}><Pic of={`farm/${ANIMALS[animal].file}`} /></span>
            <span className="f-bowl">{Array.from({ length: n }, (_, k) => <span key={k} className={k < eaten[i] ? 'arrives' : 'is-empty'}>{k < eaten[i] && <Pic of={`farm/${FEEDS[feed].file}`} />}</span>)}</span>
          </button>
        ))}
      </div>
      <div className="f-shelf">
        {shelf.map((feed) => (
          <Carry key={feed} to=".f-eater" data-food={feed} aria-label={FEEDS[feed].name} aria-pressed={held === feed} className="tile" disabled={done} onDrop={(animal) => {
            if (animal) return give(Number(animal.dataset.eater), feed);
            // a tap feeds the only animal; with more, it picks the food up for the next tap
            if (hungry.length === 1) give(0, feed);
            else { chime(); setHeld(feed); }
          }}>
            <Pic of={`farm/${FEEDS[feed].file}`} />
          </Carry>
        ))}
      </div>
    </div>
  );
}

/** Adding twos and fours. Tapping an animal shows how many legs it has. */
export function LegsStep({ step, done, tell, voice, win }: Props<'legs'>) {
  useOpening(tell, LEGS_ASK);
  const [shown, setShown] = useState<number[]>([]);
  const total = step.animals.reduce((sum, a) => sum + ANIMALS[a].legs, 0);
  return (
    <div className="room-board f-board f-legs">
      <div className="f-herd">
        {step.animals.map((animal, i) => (
          <button type="button" key={i} aria-label={`A ${ANIMALS[animal].name}`} disabled={done || shown.includes(i)} onClick={() => { chime(); setShown([...shown, i]); }}>
            <Pic of={`farm/${ANIMALS[animal].file}`} /><b className={shown.includes(i) || done ? '' : 'is-hidden'}>{ANIMALS[animal].legs}</b>
          </button>
        ))}
      </div>
      <Answers options={step.options} right={total} label={String} done={done} onRight={() => win(legsDone(total))} onWrong={() => voice(COUNT_AGAIN, LEGS_ASK)} />
    </div>
  );
}
