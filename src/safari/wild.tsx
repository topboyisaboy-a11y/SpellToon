// Safari Land, second half: the night, the water hole and looking after nature.
import { useRef, useState } from 'react';
import type { FocusEvent, PointerEvent } from 'react';
import { buzz, chime } from '../engine/ehaan/shell/audio/feedback';
import { under, vars } from '../farm/touch';
import { shuffle } from '../market/goods';
import { Answers } from '../market/money';
import { Carry, Pic } from '../market/Parts';
import { COUNT_AGAIN, NOT_THAT, countSay } from '../school/content';
import { useLater, useOpening } from '../school/hooks';
import {
  ALL_FOUND, ANIMALS, DARK, LITTER, LITTER_DONE, LOOK_ON, NOT_RUBBISH, NOW_HOW_MANY, SCRUB, SCRUB_DONE,
  findSay, gatherSay, gathered, howMany, moreDone, moreSay, nameSay, picked, picture, placePhoto, poolDone, poolSay, trashPicture,
} from './content';
import type { AnimalId, TrashId } from './content';
import type { Props } from './tracks';

const CELLS = 9;
/** Puts things in nine squares, each a little off the middle: three by three, or five in a row on a wide screen. */
const scatter = <T,>(things: T[]) => shuffle([...Array(CELLS).keys()]).slice(0, things.length).map((cell, i) => ({
  thing: things[i],
  style: vars({ '--tall': `${Math.floor(cell / 3) + 1} / ${(cell % 3) + 1}`, '--wide': `${Math.floor(cell / 5) + 1} / ${(cell % 5) + 1}`, '--dx': `${Math.random() * 24 - 12}%`, '--dy': `${Math.random() * 20 - 10}%` }),
}));

/** The dark forest. A circle of light follows the finger; an animal can only be tapped once it has been lit. */
function Dark({ animals, found, done, onTap }: { animals: AnimalId[]; found: number[]; done: boolean; onTap: (animal: AnimalId, i: number) => void }) {
  const [places] = useState(() => scatter(animals));
  const scene = useRef<HTMLDivElement>(null);
  const light = useRef({ x: -999, y: -999 });
  const seen = useRef(false);

  function shine(x: number, y: number) {
    light.current = { x, y };
    scene.current!.style.setProperty('--x', `${x}px`);
    scene.current!.style.setProperty('--y', `${y}px`);
  }
  function point(e: PointerEvent) {
    const box = scene.current!.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    if (e.type === 'pointerdown') seen.current = Math.hypot(x - light.current.x, y - light.current.y) < box.width / 6;
    shine(x, y);
  }
  function focus(e: FocusEvent<HTMLButtonElement>) {
    if (!e.currentTarget.matches(':focus-visible')) return;
    const box = scene.current!.getBoundingClientRect();
    const at = e.currentTarget.getBoundingClientRect();
    shine(at.left + at.width / 2 - box.left, at.top + at.height / 2 - box.top);
  }

  return (
    <div className={`s-dark${done ? ' is-morning' : ''}`} ref={scene} onPointerDown={point} onPointerMove={point}>
      {places.map(({ thing, style }, i) => (
        <button
          type="button"
          key={i}
          data-animal={thing}
          data-i={i}
          aria-label={ANIMALS[thing].name}
          className={`s-sleeper${found.includes(i) ? ' is-found' : ''}`}
          style={style}
          disabled={done || found.includes(i)}
          onFocus={focus}
          onClick={(e) => { if (seen.current || e.detail === 0) onTap(thing, i); }}
        >
          <Pic of={picture(thing)} />
        </button>
      ))}
      <div className="s-beam" aria-hidden="true" />
      {!done && places.map(({ style }, i) => !found.includes(i) && <span key={i} className="s-eyes" style={style} aria-hidden="true"><i /><i /></span>)}
    </div>
  );
}

/** Find each animal that Aunty Ada names. The youngest also see its picture. */
export function TorchStep({ step, done, tell, voice, win }: Props<'torch'>) {
  const { find, others } = step;
  useOpening(tell, DARK, findSay(find[0]));
  const [found, setFound] = useState<number[]>([]);
  const next = found.length;

  function tap(animal: AnimalId, i: number) {
    if (animal !== find[next]) {
      buzz();
      return voice(nameSay(animal), LOOK_ON);
    }
    chime();
    setFound([...found, i]);
    if (next + 1 === find.length) win(ALL_FOUND);
    else tell(nameSay(animal), findSay(find[next + 1]));
  }

  return (
    <div className="room-board s-board s-night">
      <div className="s-wanted">
        {find.map((id, i) => (
          <span key={id} className={i < next ? 'is-full' : i === next ? 'is-now' : ''}>{i < next || (find.length < 3 && i === next) ? <Pic of={picture(id)} /> : '?'}</span>
        ))}
      </div>
      <Dark animals={[...find, ...others]} found={found} done={done} onTap={tap} />
    </div>
  );
}

/** Find a number of the same animal, and count them on the way. */
export function GatherStep({ step, done, tell, voice, win }: Props<'gather'>) {
  const { animal, n, others } = step;
  useOpening(tell, gatherSay(animal, n));
  const [found, setFound] = useState<number[]>([]);

  function tap(tapped: AnimalId, i: number) {
    if (tapped !== animal) {
      buzz();
      return voice(LOOK_ON);
    }
    chime();
    setFound([...found, i]);
    if (found.length + 1 === n) win(gathered(animal, n));
    else voice(countSay(found.length + 1));
  }

  return (
    <div className="room-board s-board s-night">
      <div className="s-wanted" data-n={n}>
        {Array.from({ length: n }, (_, i) => <span key={i} className={i < found.length ? 'is-full' : i === found.length ? 'is-now' : ''}>{i < found.length ? <Pic of={picture(animal)} /> : i + 1}</span>)}
      </div>
      <Dark animals={[...Array<AnimalId>(n).fill(animal), ...others]} found={found} done={done} onTap={tap} />
    </div>
  );
}

/** Animals come to drink or go home. The child moves them, then says how many are there now. */
export function PoolStep({ step, done, tell, voice, win }: Props<'pool'>) {
  const { animal, start, change, options } = step;
  useOpening(tell, poolSay(animal, start, change));
  const [moved, setMoved] = useState(0);
  const later = useLater();
  const by = Math.abs(change);
  const coming = change > 0;
  const total = start + change;
  const ready = moved === by;
  // everyone keeps a place, so the ones that stay do not jump about
  const [gone, setGone] = useState<number[]>([]);

  function move(i: number) {
    if (ready) return;
    chime();
    setMoved(moved + 1);
    if (!coming) setGone([...gone, i]);
    if (moved + 1 < by) return voice(countSay(moved + 1));
    if (!options) return win(poolDone(animal, start, change));
    voice(countSay(moved + 1));
    later(() => tell(NOW_HOW_MANY), 700);
  }

  const here = coming ? start + moved : start;
  return (
    <div className="room-board s-board s-pool">
      <div className="s-scene">
        {coming && (
          <div className="s-bush">
            {Array.from({ length: by }, (_, i) => (
              <button type="button" key={i} data-move={i} aria-label={ANIMALS[animal].name} className={i < moved ? 'is-gone' : ''} disabled={done || i < moved} onClick={() => move(i)}><Pic of={picture(animal)} /></button>
            ))}
          </div>
        )}
        <div className="s-water" data-many={Math.max(start, total) > 5}>
          {Array.from({ length: here }, (_, i) => (coming
            ? <span key={i} className={i >= start ? 'arrives' : ''}><Pic of={picture(animal)} /></span>
            : <button type="button" key={i} data-move={i} aria-label={ANIMALS[animal].name} className={gone.includes(i) ? 'is-gone' : ''} disabled={done || ready || gone.includes(i)} onClick={() => move(i)}><Pic of={picture(animal)} /></button>
          ))}
        </div>
      </div>
      {options && (
        <div className={`s-ask${ready ? '' : ' is-waiting'}`}>
          <b className="s-sum">{start} {coming ? '+' : '−'} {by} = {done ? total : '?'}</b>
          <Answers options={options} right={total} label={String} done={done || !ready} onRight={() => win(poolDone(animal, start, change))} onWrong={() => tell(COUNT_AGAIN, NOW_HOW_MANY)} />
        </div>
      )}
    </div>
  );
}

/** Which side has more, or fewer? Older children say how many more. */
export function MoreStep({ step, done, tell, voice, win }: Props<'more'>) {
  const { sides, ask, options } = step;
  useOpening(tell, moreSay[ask]);
  const [out, setOut] = useState(-1);
  const [a, b] = [sides[0].n, sides[1].n];
  const right = (a > b) === (ask === 'more') ? 0 : 1;
  const group = (side: 0 | 1) => Array.from({ length: sides[side].n }, (_, i) => <span key={i} className={ask === 'by' && done && i >= Math.min(a, b) ? 'is-extra' : ''}><Pic of={picture(sides[side].animal)} /></span>);

  if (ask === 'by') {
    return (
      <div className="room-board s-board s-rows">
        <div className="s-lines" style={vars({ '--n': Math.max(a, b) })}><div>{group(0)}</div><div>{group(1)}</div></div>
        <Answers options={options} right={a - b} label={String} done={done} onRight={() => win(moreDone(ask, a, b))} onWrong={() => tell(COUNT_AGAIN, moreSay[ask])} />
      </div>
    );
  }
  return (
    <div className="room-board s-board s-more">
      {([0, 1] as const).map((side) => (
        <button
          type="button"
          key={`${side}-${out === side}`}
          data-right={side === right}
          aria-label={`${sides[side].n} ${ANIMALS[sides[side].animal].many}`}
          className={`tile${done && side === right ? ' is-right' : ''}${out === side ? ' is-no' : ''}`}
          disabled={done}
          onClick={() => {
            if (side === right) return win(moreDone(ask, a, b));
            buzz();
            setOut(side);
            voice(NOT_THAT, COUNT_AGAIN);
          }}
        >
          {group(side)}
        </button>
      ))}
    </div>
  );
}

/** Rubbish goes in the bin. Animals, flowers and shells stay where they are. */
export function LitterStep({ step, done, tell, voice, win }: Props<'litter'>) {
  const { trash, keep, count, options } = step;
  useOpening(tell, LITTER);
  const [things] = useState(() => scatter<{ trash?: TrashId; picture: string }>([...trash.map((id) => ({ trash: id, picture: trashPicture(id) })), ...keep.map((file) => ({ picture: file }))]));
  const [binned, setBinned] = useState<number[]>([]);
  const [wrong, setWrong] = useState({ i: -1, n: 0 });
  const later = useLater();
  const clean = binned.length === trash.length;
  const asked = count ? trash.filter((id) => id === count).length : 0;

  function drop(i: number) {
    if (!things[i].thing.trash) {
      buzz();
      setWrong({ i, n: wrong.n + 1 });
      return voice(NOT_RUBBISH);
    }
    chime();
    const now = binned.length + 1;
    setBinned([...binned, i]);
    if (now < trash.length) return voice(countSay(now));
    if (!count) return win(LITTER_DONE);
    voice(countSay(now));
    later(() => tell(howMany(count)), 700);
  }

  return (
    <div className="room-board s-board s-litter">
      <div className="s-land">
        <Pic of={placePhoto(step.place)} />
        <div className="s-ground">
          {things.map(({ thing, style }, i) => (thing.trash || !(clean && count)) && (
            <Carry
              key={`${i}-${wrong.i === i ? wrong.n : 0}`}
              to=".s-bin"
              data-trash={!!thing.trash}
              aria-label={thing.trash ? 'Rubbish' : 'This lives here'}
              className={`${binned.includes(i) ? 'is-gone' : ''}${wrong.i === i ? ' is-no' : ''}`}
              style={style}
              disabled={done || binned.includes(i)}
              onDrop={() => drop(i)}
            >
              <Pic of={thing.picture} />
            </Carry>
          ))}
        </div>
        {clean && count && <Answers options={options} right={asked} label={String} done={done} onRight={() => win(picked(count, asked))} onWrong={() => tell(COUNT_AGAIN, howMany(count))} />}
      </div>
      <div className="s-bin">
        <span className="s-basket"><Pic of="safari/bin.webp" /></span>
        <div>{binned.map((i) => <span key={i} className={`arrives${clean && count && things[i].thing.trash !== count ? ' is-other' : ''}`}><Pic of={things[i].thing.picture} /></span>)}</div>
      </div>
    </div>
  );
}

const RUBS = 2;

/** Rub the dirt off the river. Each patch needs two passes, and the water clears as they go. */
export function ScrubStep({ step, done, tell, win }: Props<'scrub'>) {
  useOpening(tell, SCRUB);
  const [dirt, setDirt] = useState<number[]>(() => Array(step.n).fill(RUBS));
  const over = useRef(-1);
  const left = dirt.reduce((sum, d) => sum + d, 0);

  function rub(i: number) {
    if (done || !dirt[i]) return;
    const next = dirt.map((d, k) => (k === i ? d - 1 : d));
    setDirt(next);
    chime();
    if (!next.some(Boolean)) win(SCRUB_DONE);
  }
  function move(e: PointerEvent) {
    const spot = under(e, '[data-dirt]');
    const i = spot ? Number(spot.dataset.dirt) : -1;
    if (i !== over.current && i >= 0) rub(i);
    over.current = i;
  }

  return (
    <div className="room-board s-board s-scrub" style={vars({ '--dirt': left / (step.n * RUBS) })}>
      <div className="s-river" aria-hidden="true" />
      <div className="s-muck" data-n={step.n} onPointerDown={move} onPointerMove={move} onPointerLeave={() => { over.current = -1; }}>
        {dirt.map((d, i) => (
          <button type="button" key={i} data-dirt={i} data-left={d} aria-label="Rub this dirt" disabled={done || !d} onClick={(e) => { if (e.detail === 0) rub(i); }} />
        ))}
      </div>
      {done && ['fish', 'frog', 'fish'].map((id, i) => <span key={i} className="s-back" data-i={i}><Pic of={picture(id as AnimalId)} /></span>)}
    </div>
  );
}
