import { useState } from 'react';
import type { ReactNode } from 'react';
import { buzz, chime } from '../engine/ehaan/shell/audio/feedback';
import { NOT_THAT, countSay } from '../school/content';
import { useOpening } from '../school/hooks';
import type { StepActions } from '../school/Lesson';
import {
  GIVE_CHANGE, ITEMS, SAME_NOTE, TOO_LITTLE, TOO_MUCH, TOTAL, TOTAL_HINT,
  buySay, changeDone, customerGives, findPrice, moneySay, paid, priceSay, symbol, totalDone,
} from './content';
import type { ItemId, MarketStep, NoteValue } from './content';
import { Carry, Go, Note, Pic, Tag } from './Parts';

type Props<K extends MarketStep['kind']> = StepActions & { step: Extract<MarketStep, { kind: K }> };

/** The stall front: a striped roof, goods on the counter. */
const Stall = ({ className = '', children }: { className?: string; children: ReactNode }) => (
  <div className={`room-board is-stall ${className}`}><div className="awning" aria-hidden="true" />{children}</div>
);

const Goods = ({ item, price, sold }: { item: ItemId; price?: number; sold?: boolean }) => (
  <figure className={`goods${sold ? ' is-dancing' : ''}`}>
    <Pic of={`${item}.webp`} />
    <figcaption>{ITEMS[item]}</figcaption>
    {price !== undefined && <Tag price={price} />}
  </figure>
);

/** Ages 3-4: hand over the note that looks the same. */
export function MatchStep({ step, done, tell, voice, win }: Props<'match'>) {
  useOpening(tell, buySay(step.item), SAME_NOTE);
  const [out, setOut] = useState<number[]>([]);

  function give(value: NoteValue) {
    if (value === step.note) return win(paid(value));
    buzz();
    setOut([...out, value]);
    voice(NOT_THAT, SAME_NOTE);
  }

  return (
    <Stall className="is-easy">
      <div className="counter">
        <Goods item={step.item} sold={done} />
        <div className={`mat is-one${done ? ' is-paid' : ''}`}><Note value={step.note} /></div>
      </div>
      <div className="purse is-big">
        {([1, 2, 5] as const).map((value) => (
          <Carry
            key={value}
            to=".mat"
            data-right={value === step.note}
            aria-label={symbol(value)}
            className={out.includes(value) ? 'is-out' : ''}
            disabled={done || out.includes(value)}
            onDrop={() => give(value)}
          >
            <Note value={value} />
          </Carry>
        ))}
      </div>
    </Stall>
  );
}

/** A purse and a mat. Notes go from one to the other, and can come back. */
function useNotes(purse: NoteValue[]) {
  const [given, setGiven] = useState<number[]>([]);
  const sum = given.reduce((total, i) => total + purse[i], 0);
  return { purse, given, sum, give: (i: number) => setGiven([...given, i]), takeBack: (i: number) => setGiven(given.filter((g) => g !== i)) };
}

function Purse({ notes, done, onGive }: { notes: ReturnType<typeof useNotes>; done: boolean; onGive: (i: number) => void }) {
  return (
    <div className={`purse${notes.purse.length < 4 ? ' is-big' : ''}`}>
      {notes.purse.map((value, i) => (
        <Carry key={i} to=".mat" data-value={value} aria-label={`Give ${symbol(value)}`} disabled={done || notes.given.includes(i)} onDrop={() => onGive(i)}>
          <Note value={value} />
        </Carry>
      ))}
    </div>
  );
}

function Mat({ notes, done, slots = 0 }: { notes: ReturnType<typeof useNotes>; done: boolean; slots?: number }) {
  return (
    <div className={`mat${done ? ' is-paid' : ''}`}>
      {notes.given.map((i) => (
        <button type="button" key={i} aria-label={`Take back ${symbol(notes.purse[i])}`} disabled={done || slots > 0} onClick={() => notes.takeBack(i)}>
          <Note value={notes.purse[i]} />
        </button>
      ))}
      {Array.from({ length: Math.max(0, slots - notes.given.length) }, (_, i) => <span key={`slot-${i}`} className="note is-slot" />)}
    </div>
  );
}

export function PayStep({ step, done, tell, voice, win }: Props<'pay'>) {
  useOpening(tell, buySay(step.item), priceSay(step.price));
  const notes = useNotes(step.purse);

  function give(i: number) {
    const sum = notes.sum + step.purse[i];
    notes.give(i);
    chime();
    if (step.slots && sum === step.price) return win(paid(sum));
    voice(step.slots ? countSay(sum) : moneySay(sum));
  }
  function pay() {
    if (notes.sum === step.price) return win(paid(step.price));
    buzz();
    tell(notes.sum < step.price ? TOO_LITTLE : TOO_MUCH, priceSay(step.price));
  }

  return (
    <Stall className={step.slots ? 'is-easy' : ''}>
      <div className="counter">
        <Goods item={step.item} price={step.price} sold={done} />
        <Mat notes={notes} done={done} slots={step.slots ? step.price : 0} />
      </div>
      <Purse notes={notes} done={done} onGive={give} />
      {!step.slots && <Go label="Pay 🤝🏾" done={done} disabled={notes.sum === 0} onClick={pay} />}
    </Stall>
  );
}

export function PriceStep({ step, done, tell, voice, win }: Props<'price'>) {
  useOpening(tell, findPrice(step.cost));
  const [out, setOut] = useState<ItemId[]>([]);
  return (
    <Stall>
      <div className="shelf">
        {step.items.map(({ item, price }) => (
          <button
            type="button"
            key={item}
            data-right={price === step.cost}
            className={`shelf-item${out.includes(item) ? ' is-out' : ''}`}
            disabled={done || out.includes(item)}
            onClick={() => {
              if (price === step.cost) return win(paid(price));
              buzz();
              setOut([...out, item]);
              voice(moneySay(price), findPrice(step.cost));
            }}
          >
            <Goods item={item} price={price} sold={done && price === step.cost} />
          </button>
        ))}
      </div>
    </Stall>
  );
}

export function Answers({ options, right, label, done, onRight, onWrong }: {
  options: number[]; right: number; label: (n: number) => string; done: boolean; onRight: () => void; onWrong: () => void;
}) {
  const [out, setOut] = useState<number[]>([]);
  return (
    <div className="picks is-text is-numbers">
      {options.map((n) => (
        <button
          type="button"
          key={n}
          data-right={n === right}
          className={`pick${done && n === right ? ' is-right' : ''}${out.includes(n) ? ' is-out' : ''}`}
          disabled={done || out.includes(n)}
          onClick={() => {
            if (n === right) return onRight();
            buzz();
            setOut([...out, n]);
            onWrong();
          }}
        >
          {label(n)}
        </button>
      ))}
    </div>
  );
}
export function TotalStep({ step, done, tell, win }: Props<'total'>) {
  useOpening(tell, TOTAL);
  const [a, b] = step.items;
  return (
    <Stall className="is-total">
      <div className="counter">
        {step.items.map(({ item, price }) => (
          <div className="bill" key={item}>
            <Goods item={item} price={price} sold={done} />
            <div className="small-notes" aria-hidden="true">{Array.from({ length: price }, (_, i) => <Note key={i} value={1} />)}</div>
          </div>
        ))}
      </div>
      <Answers
        options={step.options}
        right={a.price + b.price}
        label={symbol}
        done={done}
        onRight={() => win(totalDone(a.price, b.price))}
        onWrong={() => tell(TOTAL_HINT, TOTAL)}
      />
    </Stall>
  );
}

/** Ages 6-7: the child is the seller. The strip shows what was paid for and what goes back. */
export function ChangeStep({ step, done, tell, voice, win }: Props<'change'>) {
  useOpening(tell, customerGives(step.given), GIVE_CHANGE);
  const change = step.given - step.price;
  const notes = useNotes(Array<NoteValue>(5).fill(1));

  function give(i: number) {
    notes.give(i);
    chime();
    voice(moneySay(notes.sum + 1));
  }
  function hand() {
    if (notes.sum === change) return win(changeDone(step.given, step.price));
    buzz();
    tell(notes.sum < change ? TOO_LITTLE : TOO_MUCH);
  }

  return (
    <Stall>
      <div className="strip" aria-hidden="true">
        {Array.from({ length: step.given }, (_, i) => (
          <span key={i} className={i < step.price ? 'is-price' : i < step.price + notes.sum ? 'is-back' : ''} />
        ))}
      </div>
      <div className="counter">
        <Goods item={step.item} price={step.price} sold={done} />
        <div className="customer"><span aria-hidden="true">👩🏾</span><Note value={step.given} /></div>
        <Mat notes={notes} done={done} />
      </div>
      <Purse notes={notes} done={done} onGive={give} />
      <Go label="Give 🤝🏾" done={done} disabled={notes.sum === 0} onClick={hand} />
    </Stall>
  );
}
