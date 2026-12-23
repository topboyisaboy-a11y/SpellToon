import { useState } from 'react';
import { buzz, chime } from '../engine/ehaan/shell/audio/feedback';
import { NOT_THAT } from '../school/content';
import { useLater, useOpening } from '../school/hooks';
import type { StepActions } from '../school/Lesson';
import {
  LIST_DONE, LOOK_WELL, NOT_ON_LIST, REMEMBER, WHAT_GONE, WHAT_WAS, goneDone, itemSay,
} from './more';
import type { MoreStep } from './more';
import { ITEMS } from './goods';
import type { ItemId } from './goods';
import { Carry, Go, Pic } from './Parts';

type Props<K extends MoreStep['kind']> = StepActions & { step: Extract<MoreStep, { kind: K }> };

/** The list is shown for as long as the child wants, then hidden. They can always look again. */
export function RecallStep({ step, done, tell, voice, win }: Props<'recall'>) {
  // the names are spoken but not written in the bubble: they are already on the list
  const readOut = () => {
    tell(REMEMBER);
    voice(REMEMBER, ...step.list.map(itemSay));
  };
  useOpening(readOut);
  const [looking, setLooking] = useState(true);
  const [found, setFound] = useState<ItemId[]>([]);
  const [out, setOut] = useState<ItemId[]>([]);

  function pick(item: ItemId) {
    if (!step.list.includes(item)) {
      buzz();
      setOut([...out, item]);
      return voice(NOT_ON_LIST);
    }
    const next = [...found, item];
    setFound(next);
    chime();
    if (next.length === step.list.length) win(LIST_DONE);
    else voice(itemSay(item));
  }

  if (looking) {
    return (
      <div className="room-board is-list is-looking">
        <ul className="note-pad">
          {step.list.map((item) => <li key={item} data-item={item}><Pic of={`${item}.webp`} /><span>{ITEMS[item]}</span></li>)}
        </ul>
        <Go label="I know it!" done={false} disabled={false} onClick={() => { setLooking(false); tell(WHAT_WAS); }} />
      </div>
    );
  }
  return (
    <div className="room-board is-list is-picking">
      <div className="basket is-slots">
        {step.list.map((_, i) => <span key={i} className={found[i] ? 'arrives' : 'is-empty'}>{found[i] && <Pic of={`${found[i]}.webp`} />}</span>)}
        {!done && <button type="button" className="peek" onClick={() => { setLooking(true); readOut(); }}><span aria-hidden="true">👀</span> Look again</button>}
      </div>
      <div className={`goods-shelf${step.shelf.length > 6 ? ' is-many' : ''}`}>
        {step.shelf.map((item) => (
          <Carry key={`${item}-${out.includes(item)}`} to=".basket" data-item={item} className={`tile${out.includes(item) ? ' is-wrong is-out' : ''}`} disabled={done || found.includes(item) || out.includes(item)} onDrop={() => pick(item)}>
            <Pic of={`${item}.webp`} /><span>{ITEMS[item]}</span>
          </Carry>
        ))}
      </div>
    </div>
  );
}

/** Things on a mat. The cloth goes over them, one is taken away, and the cloth comes off. */
export function MissingStep({ step, done, tell, voice, win }: Props<'missing'>) {
  useOpening(tell, LOOK_WELL);
  const [stage, setStage] = useState<'look' | 'covered' | 'guess'>('look');
  const [out, setOut] = useState<ItemId[]>([]);
  const later = useLater();

  function cover() {
    setStage('covered');
    later(() => { setStage('guess'); tell(WHAT_GONE); }, 1300);
  }

  return (
    <div className="room-board is-list is-missing" data-stage={stage}>
      <div className={`cover-mat${step.mat.length > 4 ? ' is-many' : ''}`}>
        {step.mat.map((item) => {
          const away = item === step.gone && stage === 'guess' && !done;
          return <span key={item} className={away ? 'is-away' : done && item === step.gone ? 'is-back' : ''}>{away ? '?' : <Pic of={`${item}.webp`} />}</span>;
        })}
        <span className="cover" aria-hidden="true" />
      </div>
      {stage === 'guess' ? (
        <div className="choices">
          {step.options.map((item) => (
            <Carry
              key={`${item}-${out.includes(item)}`}
              to=".cover-mat"
              data-right={item === step.gone}
              className={`tile${out.includes(item) ? ' is-wrong is-out' : ''}${done && item === step.gone ? ' is-right' : ''}`}
              disabled={done || out.includes(item)}
              onDrop={() => {
                if (item === step.gone) return win(goneDone(item));
                buzz();
                setOut([...out, item]);
                voice(NOT_THAT, WHAT_GONE);
              }}
            >
              <Pic of={`${item}.webp`} /><span>{ITEMS[item]}</span>
            </Carry>
          ))}
        </div>
      ) : <Go label="Cover them" done={false} disabled={stage === 'covered'} onClick={cover} />}
    </div>
  );
}
