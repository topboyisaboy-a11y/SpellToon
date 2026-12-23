// Storyland, second half: drumming, feelings, making a story and the moonlight stage.
import { useRef, useState } from 'react';
import { buzz, chime, drum } from '../engine/ehaan/shell/audio/feedback';
import { vars } from '../farm/touch';
import { Carry, Go, Pic } from '../market/Parts';
import { NOT_THAT } from '../school/content';
import { useLater, useOpening } from '../school/hooks';
import { Pages } from './book';
import type { Props } from './book';
import {
  BEATS_AGAIN, BEATS_READY, BREATHE, BREATHED, COVERS, COVER_DONE, COVER_SAY, CURTAIN, HOLD_LONGER, MAKE, PARTS, PART_SAY, READ_MINE, SPOTS,
  actor, beatsDone, beatsSay, mouldSay, onStage, placeDone, placeSay, sameFace, toStory, wordOf,
} from './content';
import type { ActorId, Made, Mood, Move, SpotId } from './content';
import { keepMine, readMine } from './mine';
import { Scene } from './Scene';
import { art } from './stories';

/** One beat on the drum for every part of the word. */
export function BeatsStep({ step, done, tell, voice, win }: Props<'beats'>) {
  const { word, parts, help } = step;
  useOpening(tell, beatsSay(word));
  const [hits, setHits] = useState(0);

  function check() {
    if (hits === parts.length) return win(beatsDone(word, parts.length));
    buzz();
    setHits(0);
    voice(BEATS_AGAIN, beatsSay(word));
  }

  return (
    <div className="room-board t-beats">
      <div className="t-word"><Pic of={wordOf(word)} /><b>{done || help ? parts.map((part, i) => <span key={i} className={i < hits ? 'is-hit' : ''}>{part}</span>) : word}</b></div>
      <button type="button" className="t-drum" key={hits} aria-label="Beat the drum" disabled={done || hits === 6} onClick={() => { drum(); setHits(hits + 1); }}><Pic of={art('long_drum.webp')} /></button>
      <div className="t-hits" aria-label={`${hits} beats`}>{Array.from({ length: hits }, (_, i) => <i key={i} />)}</div>
      <Go label={BEATS_READY} done={done} disabled={!hits} onClick={check} />
    </div>
  );
}

/** Make a face that shows a feeling, from eyes and mouths. */
export function MouldStep({ step, done, tell, voice, win }: Props<'mould'>) {
  const { mood, choices } = step;
  useOpening(tell, mouldSay(mood));
  const [made, setMade] = useState<{ eyes?: Mood; mouth?: Mood }>({});

  function choose(part: 'eyes' | 'mouth', from: Mood) {
    if (from !== mood) {
      buzz();
      return voice(NOT_THAT, mouldSay(mood));
    }
    chime();
    const next = { ...made, [part]: from };
    setMade(next);
    if (next.eyes && next.mouth) win(sameFace(mood));
  }

  return (
    <div className="room-board t-mould">
      <div className="t-face">
        <Pic of={art('face-plain')} />
        {(['eyes', 'mouth'] as const).map((part) => made[part] && <Pic key={part} of={art(`${part}-${made[part]}`)} />)}
      </div>
      {(['eyes', 'mouth'] as const).map((part) => (
        <div className="t-bits" key={part} data-part={part}>
          {choices.map((m) => (
            <button type="button" key={m} data-right={m === mood && !made[part]} aria-label={`${part} ${choices.indexOf(m) + 1}`} aria-pressed={made[part] === m} disabled={done || Boolean(made[part])} onClick={() => choose(part, m)}>
              <Pic of={art(`${part}-${m}`)} />
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

const ENOUGH = 1500;
/** Hold to breathe in, let go to breathe out. */
export function BreatheStep({ step, done, tell, voice, win }: Props<'breathe'>) {
  useOpening(tell, BREATHE);
  const [count, setCount] = useState(0);
  const [held, setHeld] = useState(false);
  const since = useRef(0);

  function start() {
    if (done || held) return;
    since.current = performance.now();
    setHeld(true);
  }
  function stop() {
    if (!held) return;
    setHeld(false);
    if (performance.now() - since.current < ENOUGH) return voice(HOLD_LONGER);
    chime();
    setCount(count + 1);
    if (count + 1 === step.times) win(BREATHED);
  }

  return (
    <div className="room-board t-breathe">
      <button
        type="button"
        className={`t-flower${held ? ' is-in' : ''}`}
        aria-label="Hold to breathe in, let go to breathe out"
        disabled={done}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); start(); }}
        onPointerUp={stop}
        onPointerCancel={() => setHeld(false)}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); start(); } }}
        onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') stop(); }}
      >
        {Array.from({ length: 8 }, (_, i) => <i key={i} style={vars({ '--i': i })} />)}
        <span>{done ? '😌' : held ? 'In…' : count ? 'Out…' : 'Hold'}</span>
      </button>
      <div className="t-hits">{Array.from({ length: step.times }, (_, i) => <i key={i} className={i < count ? '' : 'is-empty'} />)}</div>
    </div>
  );
}

/** The child chooses who, where and what, and then reads the new book. */
export function MakeStep({ step, done, tell, voice, win }: Props<'make'>) {
  useOpening(tell, MAKE, PART_SAY[step.parts[0].part]);
  const [made, setMade] = useState<Made>({});
  const [at, setAt] = useState(0);
  const story = at === step.parts.length ? toStory(made) : null;
  if (story) return <Pages story={story} done={done} voice={voice} onEnd={() => win()} />;
  const { part, options } = step.parts[at];

  function choose(id: string) {
    chime();
    const next = { ...made, [part]: id };
    setMade(next);
    setAt(at + 1);
    if (at + 1 < step.parts.length) return tell(PART_SAY[step.parts[at + 1].part]);
    keepMine(next);
    tell(READ_MINE, toStory(next)!.pages[0].text);
  }

  return (
    <div className="room-board t-make" key={part}>
      <ol className="t-chosen">
        {step.parts.map(({ part: p }, i) => {
          const chosen = PARTS[p].find((o) => o.id === made[p]);
          return <li key={p} className={chosen ? 'is-full' : ''}>{chosen ? <Pic of={chosen.picture} /> : i + 1}</li>;
        })}
      </ol>
      <div className="t-answers" data-n={options.length}>
        {options.map((id) => {
          const option = PARTS[part].find((o) => o.id === id)!;
          return <button type="button" key={id} data-right className="tile" onClick={() => choose(id)}><Pic of={option.picture} /><span>{option.label}</span></button>;
        })}
      </div>
    </div>
  );
}

export function CoverStep({ done, tell, win }: Props<'cover'>) {
  useOpening(tell, COVER_SAY);
  const [mine] = useState(readMine);
  const [color, setColor] = useState(COVERS[0]);
  const story = toStory(mine);
  return (
    <div className="room-board t-front is-choosing">
      <div className="t-cover" style={{ background: color }}>
        <strong>My own story</strong>
        {story && <Scene of={story.cover} />}
      </div>
      <div className="t-paints">
        {COVERS.map((c, i) => <button type="button" key={c} aria-label={`Colour ${i + 1}`} aria-pressed={c === color} disabled={done} style={{ background: c }} onClick={() => { chime(); setColor(c); }} />)}
      </div>
      <Go label="This one!" done={done} disabled={false} onClick={() => { keepMine({ ...mine, color }); win(COVER_DONE); }} />
    </div>
  );
}

/** Listen, then take each actor to the right place on the stage. */
export function PlaceStep({ step, done, tell, voice, win }: Props<'place'>) {
  const { moves, atOnce, spots, actors } = step;
  const together = atOnce > 1;
  const [stood, setStood] = useState<Move[]>([]);
  const [held, setHeld] = useState<ActorId | null>(null);
  const [wrong, setWrong] = useState(0);
  const group = moves.slice(Math.floor(stood.length / atOnce) * atOnce, (Math.floor(stood.length / atOnce) + 1) * atOnce);
  useOpening(tell, ...moves.slice(0, atOnce).map(placeSay));
  const later = useLater();
  const waiting = actors.filter((id) => !stood.some((m) => m.actor === id));
  // with one actor at a time there is nothing to choose, so it is already in hand
  const shown = together ? waiting : group.map((m) => m.actor).filter((id) => waiting.includes(id));
  const hand = together ? held : shown[0] ?? null;

  function put(who: ActorId | null, spot: SpotId) {
    if (done) return;
    if (!who) return voice(...group.map(placeSay));
    const move = group.find((m) => m.actor === who);
    if (move?.spot !== spot) {
      buzz();
      setWrong(wrong + 1);
      return voice(NOT_THAT, ...group.filter((m) => !stood.includes(m)).map(placeSay));
    }
    chime();
    setHeld(null);
    const next = [...stood, move];
    setStood(next);
    if (next.length === moves.length) return win(CURTAIN);
    if (next.length % atOnce) return voice(placeDone(move));
    later(() => tell(...moves.slice(next.length, next.length + atOnce).map(placeSay)), 500);
  }

  return (
    <div className="room-board t-stage">
      <div className="t-play">
        <Scene of={onStage(stood)} />
        {spots.filter((spot) => !stood.some((m) => m.spot === spot)).map((spot) => (
          <button type="button" key={spot} className="t-spot" data-spot={spot} data-right={group.some((m) => m.spot === spot && m.actor === hand)} aria-label={SPOTS[spot].words} disabled={done} style={vars({ '--x': `${SPOTS[spot].x}%`, '--y': `${100 - SPOTS[spot].y}%` })} onClick={() => put(hand, spot)} />
        ))}
      </div>
      <div className="t-actors" data-n={shown.length}>
        {shown.map((id) => (
          <Carry key={`${id}-${wrong}`} to=".t-spot" data-actor={id} aria-label={id} aria-pressed={hand === id} className={hand === id ? 'is-held' : ''} disabled={done} onDrop={(spot) => (spot ? put(id, spot.dataset.spot as SpotId) : (setHeld(id), chime()))}>
            <Pic of={actor(id)} />
          </Carry>
        ))}
      </div>
    </div>
  );
}
