// Safari Land, first half: listening, peeking, reading footprints and finding homes.
import { useState } from 'react';
import { buzz, chime } from '../engine/ehaan/shell/audio/feedback';
import { isMuted } from '../engine/ehaan/shell/settings';
import { vars } from '../farm/touch';
import type { Card } from '../market/goods';
import { Carry, Pic } from '../market/Parts';
import { NOT_THAT } from '../school/content';
import { useOpening } from '../school/hooks';
import type { StepActions } from '../school/Lesson';
import { SOUND, useSpeaking } from '../school/voice';
import {
  ANIMALS, FROM_START, HOME, HOME_DONE, IN_ORDER, LISTEN, PEEK, PLACES, SOUNDS,
  listenOrder, livesIn, nameSay, photo, picture, placePhoto,
} from './content';
import type { AnimalId, Place, SafariStep, SoundId } from './content';

export type Props<K extends SafariStep['kind']> = StepActions & { step: Extract<SafariStep, { kind: K }> };
const clip = (id: SoundId) => `${SOUND}safari/snd/${id}`;

/** Hear one sound and choose who made it, or hear a few and tap them in the same order. */
export function HearStep({ step, done, tell, voice, win }: Props<'hear'>) {
  const { play, options } = step;
  const many = play.length > 1;
  useOpening(tell, many ? listenOrder(play.length) : LISTEN, ...play.map(clip));
  const speaking = useSpeaking();
  const [muted] = useState(isMuted);
  const [heard, setHeard] = useState(0);
  const [out, setOut] = useState<SoundId[]>([]);

  function choose(id: SoundId) {
    if (id === play[heard]) {
      chime();
      setHeard(heard + 1);
      if (heard + 1 === play.length) win(many ? IN_ORDER : SOUNDS[id].done);
      return;
    }
    buzz();
    if (many) {
      setHeard(0);
      return voice(FROM_START, ...play.map(clip));
    }
    setOut([...out, id]);
    voice(NOT_THAT, ...play.map(clip));
  }

  return (
    <div className="room-board s-board s-hear">
      <div className="s-listen">
        <button type="button" className={`s-ear${speaking ? ' is-playing' : ''}`} aria-label="Play the sound again" onClick={() => voice(...play.map(clip))}>
          <span aria-hidden="true">🔊</span>
        </button>
        {muted && <b>Turn the sound on to play.</b>}
        {many && (
          <ol className="s-heard">
            {play.map((id, i) => <li key={id} className={i < heard ? 'is-full' : ''}>{i < heard ? <Pic of={SOUNDS[id].picture} /> : i + 1}</li>)}
          </ol>
        )}
      </div>
      <div className="s-choices" data-count={options.length}>
        {options.map((id) => {
          const got = play.slice(0, heard).includes(id);
          return (
            <button type="button" key={id} data-right={id === play[heard]} className={`tile${out.includes(id) ? ' is-out' : ''}${got ? ' is-right' : ''}`} disabled={done || got || out.includes(id)} onClick={() => choose(id)}>
              <Pic of={SOUNDS[id].picture} /><span>{SOUNDS[id].label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** A real photo under patches. Each tap lifts one; the child guesses as soon as they know. */
export function PeekStep({ step, done, tell, voice, win }: Props<'peek'>) {
  useOpening(tell, PEEK);
  const [lifted, setLifted] = useState<number[]>([]);
  const [out, setOut] = useState<AnimalId[]>([]);
  return (
    <div className={`room-board is-old is-peek s-peek${lifted.length ? '' : ' is-fresh'}`}>
      <div className={`dish${done ? ' is-shown' : ''}`} style={vars({ '--grid': step.grid })}>
        <Pic of={photo(step.animal)} />
        <div className="patches">
          {Array.from({ length: step.grid ** 2 }, (_, i) => (
            <button type="button" key={i} aria-label="Lift this leaf" className={`patch${lifted.includes(i) ? ' is-gone' : ''}`} disabled={done || lifted.includes(i)} onClick={() => { chime(); setLifted([...lifted, i]); }} />
          ))}
        </div>
      </div>
      <div className="guesses">
        {step.options.map((id) => (
          <button
            type="button"
            key={id}
            data-right={id === step.animal}
            className={`tile${out.includes(id) ? ' is-out' : ''}${done && id === step.animal ? ' is-right' : ''}`}
            disabled={done || !lifted.length || out.includes(id)}
            onClick={() => {
              if (id === step.animal) return win(ANIMALS[id].fact);
              buzz();
              setOut([...out, id]);
              voice(NOT_THAT);
            }}
          >
            <Pic of={picture(id)} /><span>{ANIMALS[id].name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Footprints in the sand: whose are they, which is the same, or what comes next? */
export function TrailStep({ step, done, tell, voice, win }: Props<'trail'>) {
  useOpening(tell, step.say);
  const [right] = step.options;
  const [options] = useState(() => [...step.options].sort(() => Math.random() - 0.5));
  const [out, setOut] = useState<Card[]>([]);
  return (
    <div className="room-board s-board s-trail">
      <div className="s-row" data-n={step.row.length} style={vars({ '--n': step.row.length + (step.blank ? 1 : 0) })}>
        {step.row.map((file, i) => <span key={i}><Pic of={file} /></span>)}
        {step.blank && <span className={`s-next${done ? ' arrives' : ''}`}>{done ? <Pic of={right.picture} /> : '?'}</span>}
      </div>
      <div className="s-choices" data-count={options.length}>
        {options.map((card) => (
          <button
            type="button"
            key={card.picture}
            data-right={card === right}
            aria-label={card.label || 'This footprint'}
            className={`tile${out.includes(card) ? ' is-out' : ''}${done && card === right ? ' is-right' : ''}`}
            disabled={done || out.includes(card)}
            onClick={() => {
              if (card === right) return win(step.done);
              buzz();
              setOut([...out, card]);
              voice(NOT_THAT, step.say);
            }}
          >
            <Pic of={card.picture} />{card.label && <span>{card.label}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

/** One animal at a time is carried to the place where it lives. */
export function HomeStep({ step, done, tell, voice, win }: Props<'home'>) {
  useOpening(tell, HOME);
  const [placed, setPlaced] = useState(0);
  const [wrong, setWrong] = useState(0);
  const item = step.items[placed];

  function put(place: Place) {
    if (!item) return;
    if (place !== item.place) {
      buzz();
      setWrong(wrong + 1);
      return voice(NOT_THAT);
    }
    chime();
    setPlaced(placed + 1);
    if (placed + 1 === step.items.length) win(livesIn(item.animal, place), HOME_DONE);
    else voice(livesIn(item.animal, place));
  }

  return (
    <div className="room-board s-board s-home">
      <div className="s-holding">
        {item && (
          <Carry key={`${placed}-${wrong}`} to=".s-place" className={wrong ? 'is-wrong' : 'arrives'} onDrop={(spot) => (spot ? put(spot.dataset.place as Place) : voice(nameSay(item.animal), HOME))}>
            <Pic of={picture(item.animal)} /><b>{ANIMALS[item.animal].name}</b>
          </Carry>
        )}
      </div>
      <div className="s-places" data-n={step.places.length}>
        {step.places.map((place) => (
          <button type="button" key={place} className="s-place" data-place={place} data-right={item?.place === place} disabled={done} onClick={() => put(place)}>
            <Pic of={placePhoto(place)} />
            <b>{PLACES[place].label}</b>
            <span>{step.items.slice(0, placed).filter((i) => i.place === place).map((i) => <span key={i.animal} className="arrives"><Pic of={picture(i.animal)} /></span>)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
