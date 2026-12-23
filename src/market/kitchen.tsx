import { useRef, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import { buzz, chime } from '../engine/ehaan/shell/audio/feedback';
import { NOT_THAT } from '../school/content';
import { useOpening } from '../school/hooks';
import type { StepActions } from '../school/Lesson';
import { Choices } from '../school/steps';
import {
  BROUGHT, ITEMS, NOT_IN_THIS, NOT_YET, WASH, WASH_DONE,
  findAll, putSay, serveSay, served, stirSay,
} from './content';
import type { Dish, ItemId, MarketStep } from './content';
import { Carry, Pic } from './Parts';
import { url } from './url';

type Props<K extends MarketStep['kind']> = StepActions & { step: Extract<MarketStep, { kind: K }> };

const ENOUGH = Math.PI * 6; // three times round

/** The pot or bowl. As it is stirred the food swirls and takes the colour of the dish. */
const Vessel = ({ dish, inside, turn = 0 }: { dish: Dish; inside: ItemId[]; turn?: number }) => (
  <div className={`vessel is-${dish.vessel}`} style={{ '--soup': dish.colour, '--mixed': `${Math.min(100, (turn / ENOUGH) * 100)}%` } as CSSProperties}>
    <div className="vessel-body" />
    <div className="vessel-top">
      {inside.map((item, i) => (
        <span key={item} style={{ '--at': `${(i / dish.mix.length) * Math.PI * 2 + turn * 0.7}rad` } as CSSProperties}><Pic of={`${item}.webp`} /></span>
      ))}
    </div>
  </div>
);

const MUD = [[24, 40], [38, 62], [46, 30], [60, 58], [75, 38]];

export function WashStep({ done, tell, win }: Props<'wash'>) {
  useOpening(tell, WASH);
  const [clean, setClean] = useState<number[]>([]);

  function rub(i: number) {
    if (done || clean.includes(i)) return;
    const next = [...clean, i];
    setClean(next);
    chime();
    if (next.length === MUD.length) win(WASH_DONE);
  }

  return (
    <div
      className="room-board is-sink"
      onPointerMove={(e) => {
        const spot = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('.mud');
        if (spot) rub(Number(spot.dataset.spot));
      }}
    >
      <div className="hands">
        <span aria-hidden="true">👐🏾</span>
        {MUD.map(([x, y], i) => (
          <button type="button" key={i} className={`mud${clean.includes(i) ? ' is-clean' : ''}`} data-spot={i} aria-label="Rub the dirt" disabled={clean.includes(i)} style={{ left: `${x}%`, top: `${y}%` }} onClick={() => rub(i)} />
        ))}
      </div>
      <span className="soap" aria-hidden="true">🧼</span>
    </div>
  );
}

export function MixStep({ step, done, tell, voice, win }: Props<'mix'>) {
  const { dish } = step;
  const ask = (put: ItemId[]) => (step.named ? putSay(dish.mix[put.length], dish.vessel) : findAll(dish));
  useOpening(tell, ...(step.brought ? [BROUGHT] : []), ask([]));
  const [put, setPut] = useState<ItemId[]>([]);
  const [wrong, setWrong] = useState<{ item: ItemId; n: number } | null>(null);

  function add(item: ItemId) {
    if (step.named ? item !== dish.mix[put.length] : !dish.mix.includes(item)) {
      buzz();
      setWrong({ item, n: (wrong?.n ?? 0) + 1 });
      return voice(dish.mix.includes(item) ? NOT_THAT : NOT_IN_THIS, ask(put));
    }
    const next = [...put, item];
    setPut(next);
    setWrong(null);
    chime();
    if (next.length === dish.mix.length) return win();
    if (step.named) tell(ask(next));
  }

  return (
    <div className="room-board is-kitchen">
      <Vessel dish={dish} inside={put} />
      <div className="table">
        {step.table.map((item) => (
          <Carry
            key={`${item}-${wrong?.item === item ? wrong.n : 0}`}
            to=".vessel"
            data-item={item}
            className={`ingredient${wrong?.item === item ? ' is-wrong' : ''}`}
            disabled={done || put.includes(item)}
            onDrop={() => add(item)}
          >
            <Pic of={`${item}.webp`} /><span>{ITEMS[item]}</span>
          </Carry>
        ))}
      </div>
    </div>
  );
}

export function StirStep({ step, done, tell, win }: Props<'stir'>) {
  useOpening(tell, stirSay(step.dish.vessel));
  const [turn, setTurn] = useState(0);
  const last = useRef<number | null>(null);
  const angle = (e: PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return Math.atan2(e.clientY - box.top - box.height / 2, e.clientX - box.left - box.width / 2);
  };

  function stir(by: number) {
    if (done) return;
    const next = turn + by;
    setTurn(next);
    if (next >= ENOUGH) win(step.dish.cooked);
  }

  return (
    <div className="room-board is-kitchen">
      <div
        className="stir"
        onPointerDown={(e) => { last.current = angle(e); e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => {
          if (last.current === null) return;
          const now = angle(e);
          const by = Math.abs(now - last.current);
          last.current = now;
          stir(Math.min(by, Math.PI * 2 - by));
        }}
        onPointerUp={() => { last.current = null; }}
        onPointerCancel={() => { last.current = null; }}
      >
        <Vessel dish={step.dish} inside={step.dish.mix} turn={turn} />
        <button type="button" className="spoon" aria-label="Stir" style={{ '--turn': `${turn}rad` } as CSSProperties} disabled={done} onClick={() => stir(Math.PI / 2)}>🥄</button>
      </div>
      <div className="stirred" aria-hidden="true"><span style={{ width: `${Math.min(100, (turn / ENOUGH) * 100)}%` }} /></div>
    </div>
  );
}

export function OrderStep({ step, done, tell, voice, win }: Props<'order'>) {
  useOpening(tell, step.say);
  const [placed, setPlaced] = useState(0);
  const [wrong, setWrong] = useState<{ card: number; n: number } | null>(null);

  function place(card: number) {
    if (card !== placed) {
      buzz();
      setWrong({ card, n: (wrong?.n ?? 0) + 1 });
      return voice(NOT_YET);
    }
    setPlaced(placed + 1);
    setWrong(null);
    chime();
    if (placed + 1 === step.cards.length) win(step.done);
  }

  const Face = ({ card }: { card: number }) => <><Pic of={step.cards[card].picture} /><span>{step.cards[card].label}</span></>;
  return (
    <div className="room-board is-order">
      <ol className="line">
        {step.cards.map((card, i) => (
          <li key={card.label} className={i < placed ? 'is-full' : ''}>{i < placed ? <Face card={i} /> : i + 1}</li>
        ))}
      </ol>
      {!done && (
        <div className="line">
          {step.start.map((card) => (
            <Carry
              key={`${card}-${wrong?.card === card ? wrong.n : 0}`}
              to="ol.line"
              data-place={card}
              className={`step-card${wrong?.card === card ? ' is-wrong' : ''}`}
              disabled={card < placed}
              onDrop={() => place(card)}
            >
              <Face card={card} />
            </Carry>
          ))}
        </div>
      )}
    </div>
  );
}

export function AskStep({ step, done, tell, voice, win }: Props<'ask'>) {
  const { ask } = step;
  useOpening(tell, ask.say);
  return (
    <div className="room-board">
      <Choices
        choices={ask.choices.map((c) => (c.image ? { ...c, image: url(c.image) } : c))}
        done={done}
        onRight={() => win(ask.done)}
        onWrong={() => voice(NOT_THAT, ask.say)}
      />
    </div>
  );
}

export function ServeStep({ step, done, tell, win }: Props<'serve'>) {
  useOpening(tell, serveSay);
  return (
    <div className="room-board is-serve">
      <button type="button" className={`served${done ? ' is-open' : ''}`} aria-label="Lift the lid" disabled={done} onClick={() => win(served(step.dish))}>
        <span className={`meal${step.dish.plate.length === 1 ? ' is-photo' : ''}`}>{step.dish.plate.map((p) => <Pic key={p} of={p} />)}</span>
        <span className="lid" aria-hidden="true" />
      </button>
    </div>
  );
}
