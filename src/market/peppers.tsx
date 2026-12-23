import { useRef, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import { buzz, chime } from '../engine/ehaan/shell/audio/feedback';
import { COUNT_AGAIN, NOT_THAT, countSay } from '../school/content';
import { useOpening } from '../school/hooks';
import type { StepActions } from '../school/Lesson';
import {
  GAP_IN_ROW, NEXT_IN_ROW, PATTERN_DONE, SORTED,
  binSay, countThem, gatherSay, gathered, numberSay, sortSay, stacksDone, stacksSay, tensAsk, tensDone, tensSay,
} from './more';
import type { Bin, MoreStep, ThingId } from './more';
import { Answers } from './money';
import { Carry } from './Parts';
import { Thing } from './Things';

type Props<K extends MoreStep['kind']> = StepActions & { step: Extract<MoreStep, { kind: K }> };

/** Ages 3-4: one vegetable at a time, dragged into a basket or sent there by tapping the basket. */
export function SortStep({ step, done, tell, voice, win }: Props<'sort'>) {
  useOpening(tell, sortSay(step.bins));
  const [sorted, setSorted] = useState(0);
  const [wrong, setWrong] = useState(0);
  const item = step.items[sorted];

  function put(bin?: Bin) {
    if (!item || !bin) return;
    if (bin !== item.bin) {
      buzz();
      setWrong(wrong + 1);
      return voice(NOT_THAT);
    }
    chime();
    setSorted(sorted + 1);
    if (sorted + 1 === step.items.length) win(SORTED);
    else voice(binSay(bin));
  }

  const basket = (bin: Bin) => (
    <button type="button" className="bin" data-bin={bin} data-right={item?.bin === bin} aria-label={`${bin} basket`} disabled={done} onClick={() => put(bin)}>
      <span className="bin-inside">
        {step.items.slice(0, sorted).filter((i) => i.bin === bin).map((i, n) => <span key={n} className={i.big ? '' : 'is-small'}><Thing of={i.veg} /></span>)}
      </span>
      <span className="bin-front">{bin === 'big' || bin === 'small' ? <span className={`bin-sign is-${bin}`}><Thing of={step.items[0].veg} /></span> : <span className="bin-dot" />}</span>
    </button>
  );
  return (
    <div className="room-board is-veg is-sort">
      {basket(step.bins[0])}
      <div className="sorting">
        {item && (
          <Carry key={`${sorted}-${wrong}`} to=".bin" className={`loose${item.big ? '' : ' is-small'}${wrong ? ' is-again' : ''}`} aria-label={item.veg} onDrop={(place) => (place ? put(place.dataset.bin as Bin) : voice(sortSay(step.bins)))}>
            <Thing of={item.veg} />
          </Carry>
        )}
      </div>
      {basket(step.bins[1])}
    </div>
  );
}

/** Put an exact number in the basket. There are a few too many on the table, and the basket closes when it has enough. */
export function GatherStep({ step, done, tell, voice, win }: Props<'gather'>) {
  useOpening(tell, gatherSay(step.veg, step.count));
  const [taken, setTaken] = useState<number[]>([]);

  function take(i: number) {
    const next = [...taken, i];
    setTaken(next);
    chime();
    if (next.length === step.count) win(gathered(step.veg, step.count));
    else voice(countSay(next.length));
  }

  return (
    <div className="room-board is-veg is-gather">
      <div className="basket" aria-label={`${taken.length} in the basket`}>
        {taken.map((i) => <span key={i} className="arrives"><Thing of={step.veg} /></span>)}
        <b className="target">{step.count}</b>
      </div>
      <div className="heap">
        {Array.from({ length: step.count + 2 }, (_, i) => (
          <Carry key={i} to=".basket" aria-label="Take one" disabled={done || taken.includes(i)} onDrop={() => take(i)}><Thing of={step.veg} /></Carry>
        ))}
      </div>
    </div>
  );
}

/** Age 5: count a tray set out in rows of five, so the fives can be seen. */
export function CountStep({ step, done, tell, voice, win }: Props<'count'>) {
  const ask = countThem(step.veg);
  useOpening(tell, ask);
  const [counted, setCounted] = useState<number[]>([]);
  return (
    <div className="room-board is-veg is-count">
      <div className="tray">
        {Array.from({ length: step.count }, (_, i) => {
          const n = counted.indexOf(i) + 1;
          return (
            <button
              type="button"
              key={i}
              className={n ? 'is-counted' : ''}
              aria-label={n ? String(n) : 'Count this one'}
              disabled={done || n > 0}
              onClick={() => {
                setCounted([...counted, i]);
                chime();
                voice(countSay(counted.length + 1));
              }}
            >
              <Thing of={step.veg} />{n > 0 && <b>{n}</b>}
            </button>
          );
        })}
      </div>
      <Answers
        options={step.options}
        right={step.count}
        label={String}
        done={done}
        onRight={() => win(gathered(step.veg, step.count))}
        onWrong={() => { setCounted([]); tell(COUNT_AGAIN); }}
      />
    </div>
  );
}

/** Which one goes in the gap? Used for vegetables and for cloth. */
export function PatternStep({ step, done, tell, voice, win }: Props<'pattern'>) {
  const ask = step.gap === step.row.length - 1 ? NEXT_IN_ROW : GAP_IN_ROW;
  useOpening(tell, ask);
  const [out, setOut] = useState<ThingId[]>([]);
  const right = step.row[step.gap];

  function place(thing: ThingId) {
    if (thing === right) return win(PATTERN_DONE);
    buzz();
    setOut([...out, thing]);
    voice(NOT_THAT, ask);
  }

  return (
    <div className={`room-board is-pattern${right.startsWith('cloth') ? ' is-cloth' : ''}`}>
      <ol className={`beads${done ? ' is-done' : ''}`} style={{ '--n': step.row.length } as CSSProperties}>
        {step.row.map((thing, i) => (
          <li key={i} style={{ '--i': i } as CSSProperties} className={i === step.gap && !done ? 'is-gap' : ''}>{i === step.gap && !done ? '?' : <Thing of={thing} />}</li>
        ))}
      </ol>
      <div className="choices">
        {step.options.map((thing) => (
          <Carry key={`${thing}-${out.includes(thing)}`} to=".is-gap" data-right={thing === right} aria-label={thing} className={`tile${out.includes(thing) ? ' is-wrong is-out' : ''}`} disabled={done || out.includes(thing)} onDrop={() => place(thing)}>
            <Thing of={thing} />
          </Carry>
        ))}
      </div>
    </div>
  );
}

/** Ages 6-7: rub or tap to fill baskets of ten. What is left over is the ones. */
export function TensStep({ step, done, tell, voice, win }: Props<'tens'>) {
  useOpening(tell, tensSay(step.veg));
  const tens = Math.floor(step.count / 10);
  const [taken, setTaken] = useState<number[]>([]);
  const latest = useRef<number[]>([]);
  const ready = taken.length === tens * 10;

  function take(i: number) {
    // a quick rub can touch several before React draws again
    if (latest.current.length === tens * 10 || latest.current.includes(i)) return;
    latest.current = [...latest.current, i];
    const n = latest.current.length;
    setTaken(latest.current);
    chime();
    if (n === tens * 10) tell(numberSay(n), tensAsk(step.veg));
    else if (n % 10 === 0) voice(numberSay(n));
  }
  function rub(e: PointerEvent) {
    const under = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-loose]');
    if (under) take(Number(under.dataset.loose));
  }

  return (
    <div className="room-board is-veg is-tens">
      <div className="ten-baskets">
        {Array.from({ length: tens }, (_, b) => {
          const inside = Math.min(10, Math.max(0, taken.length - b * 10));
          return (
            <div key={b} className={`ten${inside === 10 ? ' is-full' : ''}`}>
              {Array.from({ length: 10 }, (_, i) => <span key={i}>{i < inside && <Thing of={step.veg} />}</span>)}
              {inside === 10 && <b>10</b>}
            </div>
          );
        })}
      </div>
      <div className="loose-ones" onPointerDown={(e) => { if (e.target instanceof Element) e.target.releasePointerCapture?.(e.pointerId); rub(e); }} onPointerMove={(e) => { if (e.pointerType !== 'mouse' || e.buttons) rub(e); }}>
        {Array.from({ length: step.count }, (_, i) => (
          <button type="button" key={i} data-loose={i} aria-label="Take one" className={taken.includes(i) ? 'is-gone' : ''} disabled={ready || taken.includes(i)} onClick={() => take(i)}><Thing of={step.veg} /></button>
        ))}
      </div>
      <div className={`tens-answers${ready ? '' : ' is-waiting'}`} inert={!ready}>
        <Answers options={step.options} right={step.count} label={String} done={done} onRight={() => win(tensDone(step.count))} onWrong={() => voice(NOT_THAT, tensAsk(step.veg))} />
      </div>
    </div>
  );
}

/** Ages 6-7: tap each full basket to count in tens. */
export function StacksStep({ step, done, tell, voice, win }: Props<'stacks'>) {
  const ask = stacksSay(step.veg);
  useOpening(tell, ask);
  const [counted, setCounted] = useState<number[]>([]);
  return (
    <div className="room-board is-veg is-stacks">
      <div className="ten-baskets">
        {Array.from({ length: step.tens }, (_, b) => {
          const n = counted.indexOf(b) + 1;
          return (
            <button
              type="button"
              key={b}
              className={`ten${n ? ' is-full' : ''}`}
              aria-label="A basket of ten"
              disabled={done || n > 0}
              onClick={() => {
                setCounted([...counted, b]);
                chime();
                voice(numberSay((counted.length + 1) * 10));
              }}
            >
              {Array.from({ length: 10 }, (_, i) => <span key={i}><Thing of={step.veg} /></span>)}
              {n > 0 && <b>{n * 10}</b>}
            </button>
          );
        })}
      </div>
      <Answers options={step.options} right={step.tens * 10} label={String} done={done} onRight={() => win(stacksDone(step.tens))} onWrong={() => { setCounted([]); voice(NOT_THAT, ask); }} />
    </div>
  );
}
