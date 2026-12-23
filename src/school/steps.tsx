import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { buzz, chime } from '../engine/ehaan/shell/audio/feedback';
import Trace from './Trace';
import {
  COUNT_AGAIN, EXPERIMENTS, FLAG, FLAG_DONE, FLAG_HINT, GUESSED, NEED_MORE, NOT_THAT, PATH_DONE, SURPRISE, TOO_MANY,
  boardDone, boardSay, countSay, spellDone, spellSay, startsWith, sumAsk, sumDone, traceSay,
} from './content';
import type { Fact, Letter, Step } from './content';

export interface StepProps<K extends Step['kind']> {
  step: Extract<Step, { kind: K }>;
  done: boolean;
  /** Aunty Ada says this, and it shows in her speech bubble. */
  tell: (...lines: string[]) => void;
  /** Says something quickly without changing the bubble. */
  voice: (...lines: string[]) => void;
  /** The step is finished; the Next button appears. */
  win: (...lines: string[]) => void;
}

const photo = (name: string) => `${import.meta.env.BASE_URL}assets/school/${name}.jpg`;
const Picture = ({ of }: { of: string }) => (of.endsWith('.svg')
  ? <img className="drawing" src={`${import.meta.env.BASE_URL}assets/school/${of}`} alt="" />
  : of);
const delay = (i: number) => ({ '--i': i }) as CSSProperties;

function useOpening(tell: (...lines: string[]) => void, ...lines: string[]) {
  const opening = useRef({ tell, lines });
  useEffect(() => opening.current.tell(...opening.current.lines), []);
}

/** Runs something later, unless the child has already moved on. */
function useLater() {
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);
  return (run: () => void, ms: number) => timers.current.push(window.setTimeout(run, ms));
}

/* ---- ABC ---- */
export function PathStep({ step, done, tell, win }: StepProps<'path'>) {
  useOpening(tell, step.say);
  return (
    <div className="room-board is-sand">
      <Trace strokes={[step.stroke]} rider={step.emoji} goal={step.goal} done={done} onDone={() => win(PATH_DONE)} />
    </div>
  );
}

/** A traced letter wakes up, opens its eyes and dances. */
function LiveLetter({ letter }: { letter: Letter }) {
  return (
    <div className="live-letter">
      <svg viewBox="-6 -14 112 124" aria-hidden="true">
        {letter.strokes.map((d) => <path key={d} d={d} className="live-edge" />)}
        {letter.strokes.map((d) => <path key={d} d={d} className="live-body" />)}
        <g className="live-face">
          <circle cx="39" cy="17" r="10.5" /><circle cx="61" cy="17" r="10.5" />
          <circle cx="41" cy="18" r="4.6" className="live-pupil" /><circle cx="59" cy="18" r="4.6" className="live-pupil" />
          <path d="M40 33q10 11 20 0Z" className="live-mouth" />
        </g>
      </svg>
      <figure>
        <span className="room-emoji"><Picture of={letter.emoji} /></span>
        <figcaption>{letter.picture}</figcaption>
      </figure>
    </div>
  );
}

export function LetterStep({ step, done, tell, win }: StepProps<'letter'>) {
  useOpening(tell, traceSay(step.letter));
  return (
    <div className="room-board is-chalk">
      {done
        ? <LiveLetter letter={step.letter} />
        : <Trace strokes={step.letter.strokes} done={done} onDone={() => win(startsWith(step.letter))} />}
    </div>
  );
}

function Choices({ choices, done, onRight, onWrong }: {
  choices: Fact['choices']; done: boolean; onRight: () => void; onWrong: () => void;
}) {
  const [order] = useState(() => [...choices].sort(() => Math.random() - 0.5));
  const [ruledOut, setRuledOut] = useState<string[]>([]);
  return (
    <div className={`picks${order.every((c) => !c.photo && !c.emoji) ? ' is-text' : ''}`}>
      {order.map((choice, i) => {
        const right = choice.label === choices[0].label;
        const out = ruledOut.includes(choice.label);
        return (
          <button
            type="button"
            key={choice.label}
            style={delay(i)}
            data-right={right}
            className={`pick${done && right ? ' is-right' : ''}${out ? ' is-out' : ''}`}
            disabled={done || out}
            onClick={() => {
              if (right) return onRight();
              buzz();
              setRuledOut([...ruledOut, choice.label]);
              onWrong();
            }}
          >
            {choice.photo && <img src={photo(choice.photo)} alt="" />}
            {choice.emoji && <span className="room-emoji"><Picture of={choice.emoji} /></span>}
            <span>{choice.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function ChooseStep({ step, done, tell, voice, win }: StepProps<'choose'>) {
  useOpening(tell, step.say);
  return (
    <div className="room-board">
      <Choices choices={step.choices} done={done} onRight={() => win(step.done)} onWrong={() => voice(NOT_THAT, step.say)} />
    </div>
  );
}

export function SpellStep({ step, done, tell, voice, win }: StepProps<'spell'>) {
  useOpening(tell, spellSay(step.word));
  const [used, setUsed] = useState<number[]>([]);
  const [wrong, setWrong] = useState<{ tile: number; n: number } | null>(null);

  function press(tile: number) {
    if (step.tiles[tile] !== step.word[used.length]) {
      buzz();
      setWrong({ tile, n: (wrong?.n ?? 0) + 1 });
      return voice(NOT_THAT);
    }
    const next = [...used, tile];
    setUsed(next);
    setWrong(null);
    if (next.length === step.word.length) win(spellDone(step.word));
    else voice(`${step.tiles[tile].toUpperCase()}.`);
  }

  return (
    <div className="room-board is-chalk spell">
      <span className={`room-emoji${done ? ' is-dancing' : ''}`}><Picture of={step.emoji} /></span>
      <div className="spell-slots" aria-label={`Word so far: ${used.map((t) => step.tiles[t]).join('')}`}>
        {[...step.word].map((letter, i) => <span key={i} className={i < used.length ? 'is-full' : ''}>{i < used.length ? letter : ''}</span>)}
      </div>
      <div className="spell-tiles">
        {step.tiles.map((letter, i) => (
          <button
            type="button"
            key={`${i}-${wrong?.tile === i ? wrong.n : 0}`}
            className={`spell-tile${wrong?.tile === i ? ' is-wrong' : ''}`}
            disabled={done || used.includes(i)}
            onClick={() => press(i)}
          >
            {letter}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---- 123: the danfo ---- */
const KIDS = ['👧🏾', '👦🏿', '👧🏿', '👦🏾', '🧒🏾', '👧🏽', '🧒🏿'];

function Danfo({ aboard, seats, gone, onSeat }: { aboard: number; seats: number; gone: boolean; onSeat?: () => void }) {
  const kids = Array.from({ length: seats }, (_, i) => (i < aboard ? <span className="danfo-kid">{KIDS[i % KIDS.length]}</span> : null));
  return (
    <div className={`danfo${gone ? ' is-gone' : ''}`}>
      <div className="danfo-roof" />
      <div className="danfo-body">
        <div className="danfo-seats" style={{ '--cols': seats > 4 ? Math.ceil(seats / 2) : seats } as CSSProperties}>
          {kids.map((kid, i) => (kid && onSeat
            ? <button type="button" key={i} className="danfo-seat" aria-label="Let one child off" onClick={onSeat}>{kid}</button>
            : <span key={i} className="danfo-seat">{kid}</span>))}
        </div>
        <div className="danfo-stripe" />
        <span className="danfo-light" />
      </div>
      <span className="danfo-wheel" /><span className="danfo-wheel is-front" />
    </div>
  );
}

export function BoardStep({ step, done, tell, voice, win }: StepProps<'board'>) {
  useOpening(tell, boardSay(step.target));
  const total = step.target + (step.target > 6 ? 2 : 3);
  const [aboard, setAboard] = useState(0);

  function hopOn() {
    setAboard(aboard + 1);
    chime();
    voice(countSay(aboard + 1));
  }
  function go() {
    if (aboard === step.target) return win(boardDone(step.target));
    buzz();
    tell(aboard < step.target ? NEED_MORE : TOO_MANY, boardSay(step.target));
  }

  return (
    <div className="room-board is-road">
      <div className="target" aria-hidden="true">{step.target}</div>
      <Danfo aboard={aboard} seats={total} gone={done} onSeat={done ? undefined : () => setAboard(aboard - 1)} />
      <div className="bus-stop">
        {Array.from({ length: total }, (_, i) => (
          <button
            type="button"
            key={i}
            className="kid"
            style={delay(i)}
            aria-label="Child waiting for the bus"
            disabled={done || i < aboard}
            onClick={hopOn}
          >
            {KIDS[i % KIDS.length]}
          </button>
        ))}
      </div>
      {!done && <button type="button" className="game-button go" disabled={aboard === 0} onClick={go}>Go! 🚦</button>}
    </div>
  );
}

export function SumStep({ step, done, tell, win }: StepProps<'sum'>) {
  useOpening(tell, sumAsk(step.on, step.change));
  const [out, setOut] = useState<number[]>([]);
  const answer = step.on + step.change;
  const waiting = Math.abs(step.change);
  return (
    <div className="room-board is-road is-sum">
      <div className="target">{step.on} {step.change > 0 ? '+' : '−'} {waiting} = {done ? answer : '?'}</div>
      <Danfo
        aboard={done ? answer : step.on - (step.change < 0 ? waiting : 0)}
        seats={Math.max(answer, step.on)}
        gone={done}
      />
      <div className="bus-stop" aria-hidden="true">
        {!done && Array.from({ length: waiting }, (_, i) => <span key={i} className="kid" style={delay(i)}>{KIDS[(step.on + i) % KIDS.length]}</span>)}
      </div>
      <div className="picks is-text is-numbers">
        {step.options.map((n, i) => (
          <button
            type="button"
            key={n}
            style={delay(i)}
            data-right={n === answer}
            className={`pick${done && n === answer ? ' is-right' : ''}${out.includes(n) ? ' is-out' : ''}`}
            disabled={done || out.includes(n)}
            onClick={() => {
              if (n === answer) return win(sumDone(step.on, step.change));
              buzz();
              setOut([...out, n]);
              tell(COUNT_AGAIN, sumAsk(step.on, step.change));
            }}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---- science ---- */
export function ExperimentStep({ step, done, tell, win }: StepProps<'experiment'>) {
  const lab = EXPERIMENTS[step.experiment];
  const thing = lab.things[step.thing];
  useOpening(tell, lab.ask(thing.name));
  const later = useLater();
  const [guess, setGuess] = useState<boolean | null>(null);

  function test(value: boolean) {
    setGuess(value);
    // watch what happens first, then hear why
    later(() => win(value === thing.yes ? GUESSED : SURPRISE, thing.why), 1500);
  }

  const result = guess === null ? '' : thing.yes ? ' is-yes' : ' is-no';
  return (
    <div className="room-board is-lab">
      <div className={`lab lab-${lab.kind}${result}`}>
        {lab.kind === 'water' && <div className="prop-water" />}
        {lab.kind === 'magnet' && <span className="prop-magnet">🧲</span>}
        {lab.kind === 'bulb' && (
          <>
            <svg className="prop-wire" viewBox="0 0 200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M78 98H26V26H174V98H122" /></svg>
            <span className="prop-battery">🔋</span>
            <span className="prop-bulb">💡</span>
          </>
        )}
        <span className="lab-thing">{thing.emoji}</span>
      </div>
      {!done && (
        <div className="picks is-guess">
          {[true, false].map((value) => (
            <button
              type="button"
              key={String(value)}
              className={`pick${guess === value ? ' is-chosen' : ''}`}
              disabled={guess !== null}
              onClick={() => test(value)}
            >
              <span className="room-emoji">{value ? lab.yesArt : lab.noArt}</span>
              <span>{value ? lab.yes : lab.no}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---- Nigeria and the world ---- */
const PAINTS = [{ name: 'Green', css: '#008751' }, { name: 'White', css: '#ffffff' }, { name: 'Red', css: '#e8483f' }];

export function FlagStep({ done, tell, win }: StepProps<'flag'>) {
  useOpening(tell, FLAG);
  const [paint, setPaint] = useState(0);
  const [stripes, setStripes] = useState<(number | null)[]>([null, null, null]);

  function fill(i: number) {
    const next = stripes.map((s, j) => (j === i ? paint : s));
    setStripes(next);
    chime();
    if (next.includes(null)) return;
    if (next.join() === '0,1,0') return win(FLAG_DONE);
    tell(FLAG_HINT);
  }

  return (
    <div className="room-board flag-room">
      <div className={`flag${done ? ' is-flying' : ''}`}>
        {stripes.map((s, i) => (
          <button
            type="button"
            key={i}
            disabled={done}
            aria-label={`Stripe ${i + 1}${s === null ? '' : `, ${PAINTS[s].name}`}`}
            className={s === null ? 'is-empty' : ''}
            style={s === null ? undefined : { background: PAINTS[s].css }}
            onClick={() => fill(i)}
          />
        ))}
      </div>
      {!done && (
        <div className="paints">
          {PAINTS.map((p, i) => (
            <button type="button" key={p.name} aria-pressed={paint === i} onClick={() => setPaint(i)}>
              <span style={{ background: p.css }} />{p.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function FactStep({ step, done, tell, voice, win }: StepProps<'fact'>) {
  const { fact } = step;
  useOpening(tell, fact.fact);
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <div className="room-board fact">
        <figure className="postcard">
          <img src={photo(fact.photo)} alt="" />
          <figcaption>{fact.title}</figcaption>
        </figure>
        <button type="button" className="game-button go" onClick={() => { setAsking(true); tell(fact.ask); }}>I saw it! 👀</button>
      </div>
    );
  }
  return (
    <div className="room-board">
      <Choices choices={fact.choices} done={done} onRight={() => win(fact.fact)} onWrong={() => voice(NOT_THAT, fact.ask)} />
    </div>
  );
}

/* ---- playground ---- */
export function BalloonStep({ step, done, tell, voice, win }: StepProps<'balloons'>) {
  useOpening(tell, step.say);
  const [popped, setPopped] = useState<number[]>([]);
  const [wrong, setWrong] = useState<{ i: number; n: number } | null>(null);
  const goal = step.balloons.filter((b) => b.right).length;

  function press(i: number) {
    const balloon = step.balloons[i];
    if (!balloon.right) {
      buzz();
      setWrong({ i, n: (wrong?.n ?? 0) + 1 });
      return voice(balloon.say);
    }
    const next = [...popped, i];
    setPopped(next);
    chime();
    if (next.length === goal) win();
  }

  return (
    <div className="room-board is-sky">
      <div className="balloons">
        {step.balloons.map((b, i) => (
          <button
            type="button"
            key={`${i}-${wrong?.i === i ? wrong.n : 0}`}
            data-right={b.right}
            aria-label={b.label || b.say.replace('That one is ', '').replace('.', '')}
            className={`balloon${popped.includes(i) ? ' is-popped' : ''}${wrong?.i === i ? ' is-wrong' : ''}${done && !b.right ? ' is-free' : ''}`}
            style={{ ...delay(i), '--b': b.color } as CSSProperties}
            disabled={done || popped.includes(i)}
            onClick={() => press(i)}
          >
            <span>{b.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function PairsStep({ step, done, tell, voice, win }: StepProps<'pairs'>) {
  useOpening(tell, step.say);
  const later = useLater();
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<string[]>([]);

  function flip(i: number) {
    if (open.length === 2 || open.includes(i)) return;
    const card = step.cards[i];
    if (open.length === 0) {
      setOpen([i]);
      return voice(card.say);
    }
    setOpen([open[0], i]);
    if (step.cards[open[0]].pair !== card.pair) {
      voice(card.say);
      later(() => setOpen([]), 1300);
      return;
    }
    const next = [...found, card.pair];
    chime();
    voice(card.say);
    later(() => {
      setFound(next);
      setOpen([]);
      if (next.length * 2 === step.cards.length) win();
    }, 700);
  }

  return (
    <div className="room-board">
      <div className="cards">
        {step.cards.map((card, i) => {
          const matched = found.includes(card.pair);
          const up = matched || open.includes(i);
          return (
            <button
              type="button"
              key={i}
              data-pair={card.pair}
              data-long={/^\d\+/.test(card.face) || undefined}
              className={`card${up ? ' is-up' : ''}${matched ? ' is-matched' : ''}`}
              aria-label={up ? card.say : `Card ${i + 1}, face down`}
              disabled={done || matched}
              onClick={() => flip(i)}
            >
              <span><Picture of={up ? card.face : '⭐'} /></span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

