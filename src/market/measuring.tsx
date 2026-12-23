import { useState } from 'react';
import type { CSSProperties } from 'react';
import { buzz, chime } from '../engine/ehaan/shell/audio/feedback';
import { COUNT_AGAIN, GUESSED, NOT_THAT, SURPRISE, countSay } from '../school/content';
import { useLater, useOpening } from '../school/hooks';
import type { StepActions } from '../school/Lesson';
import {
  HEAVIER, HOW_MANY, HOW_MANY_NOW, JARS, POUR_LESS, POUR_MORE, WEIGH,
  cupsDone, halfDone, halfSay, pourDone, pourSay,
} from './content';
import type { Dish, MarketStep } from './content';
import { Answers } from './money';
import { Carry, Go, Pic } from './Parts';

type Props<K extends MarketStep['kind']> = StepActions & { step: Extract<MarketStep, { kind: K }> };

/** A glass jar. `level` runs from 0 to 1; `lines` marks one line for each cup. */
const Jar = ({ level, grain, lines = 0 }: { level: number; grain: Dish['grain']; lines?: number }) => (
  <span className="jar" data-grain={grain} style={{ '--level': level } as CSSProperties}>
    <span className="jar-fill" />
    {Array.from({ length: Math.max(0, lines - 1) }, (_, i) => <i key={i} style={{ bottom: `${((i + 1) / lines) * 100}%` }} />)}
  </span>
);

const Cup = ({ grain }: { grain: Dish['grain'] }) => <span className="cup" data-grain={grain} />;

export function JarsStep({ step, done, tell, voice, win }: Props<'jars'>) {
  const ask = JARS[step.ask];
  useOpening(tell, ask.say);
  const right = step.ask === 'full' || step.ask === 'most' ? Math.max(...step.levels) : Math.min(...step.levels);
  const [out, setOut] = useState<number[]>([]);
  return (
    <div className="room-board is-measure">
      <div className="jars">
        {step.levels.map((level, i) => (
          <button
            type="button"
            key={level}
            data-right={level === right}
            aria-label={`Jar ${i + 1}`}
            className={`jar-pick${done && level === right ? ' is-right' : ''}${out.includes(level) ? ' is-out' : ''}`}
            disabled={done || out.includes(level)}
            onClick={() => {
              if (level === right) return win(ask.done);
              buzz();
              setOut([...out, level]);
              voice(NOT_THAT, ask.say);
            }}
          >
            <Jar level={level} grain={step.grain} />
          </button>
        ))}
      </div>
    </div>
  );
}

/** The sack: each tap or drag pours one cup into the jar. */
const Sack = ({ grain, disabled, onPour }: { grain: Dish['grain']; disabled: boolean; onPour: () => void }) => (
  <div className="sack">
    <Pic of={`${grain}.webp`} />
    <Carry to=".jar-spot" className="scoop" aria-label={`Pour one cup of ${grain}`} disabled={disabled} onDrop={onPour}><Cup grain={grain} /></Carry>
  </div>
);

export function FillStep({ step, done, tell, voice, win }: Props<'fill'>) {
  const ask = step.half ? halfSay(step.capacity) : pourSay(step.target, step.grain);
  useOpening(tell, ask);
  const [cups, setCups] = useState(0);

  function pour() {
    setCups(cups + 1);
    chime();
    voice(countSay(cups + 1));
  }
  function check() {
    if (cups === step.target) return win(step.half ? halfDone(step.capacity) : pourDone(step.target, step.grain));
    buzz();
    tell(cups < step.target ? POUR_MORE : POUR_LESS, ask);
  }

  return (
    <div className="room-board is-measure">
      <div className="target" aria-hidden="true">{step.half ? '½' : step.target}</div>
      <div className="pouring">
        <Sack grain={step.grain} disabled={done || cups === step.capacity} onPour={pour} />
        <button type="button" className={`jar-spot${done ? ' is-dancing' : ''}`} aria-label={`Take a cup out. ${cups} in the jar`} disabled={done || cups === 0} onClick={() => setCups(cups - 1)}>
          <Jar level={cups / step.capacity} grain={step.grain} lines={step.capacity} />
        </button>
      </div>
      <Go label="Done! 👍🏾" done={done} disabled={cups === 0} onClick={check} />
    </div>
  );
}

export function HowManyStep({ step, done, tell, voice, win }: Props<'howmany'>) {
  useOpening(tell, HOW_MANY);
  const [cups, setCups] = useState(0);
  const full = cups === step.capacity;

  function pour() {
    setCups(cups + 1);
    chime();
    if (cups + 1 === step.capacity) tell(HOW_MANY_NOW);
    else voice(countSay(cups + 1));
  }

  return (
    <div className="room-board is-measure is-howmany">
      <div className="pouring">
        <Sack grain={step.grain} disabled={full} onPour={pour} />
        <span className="jar-spot"><Jar level={cups / step.capacity} grain={step.grain} /></span>
      </div>
      <div className="tally" aria-hidden="true">{Array.from({ length: cups }, (_, i) => <Cup key={i} grain={step.grain} />)}</div>
      <div className="stall-dock">{full && (
        <Answers
          options={step.options}
          right={step.capacity}
          label={String}
          done={done}
          onRight={() => win(cupsDone(step.capacity))}
          onWrong={() => tell(COUNT_AGAIN, HOW_MANY_NOW)}
        />
      )}</div>
    </div>
  );
}

/** Guess first, then watch the scale tip. */
export function ScaleStep({ step, done, tell, win }: Props<'scale'>) {
  useOpening(tell, HEAVIER);
  const later = useLater();
  const pair = WEIGH[step.pair];
  const sides = step.flip ? [pair.light, pair.heavy] : [pair.heavy, pair.light];
  const [guess, setGuess] = useState<number | null>(null);

  function choose(i: number) {
    setGuess(i);
    later(() => win(sides[i] === pair.heavy ? GUESSED : SURPRISE, pair.why), 1500);
  }

  return (
    <div className="room-board is-measure is-scale">
      <div className="scale" data-down={guess === null ? undefined : step.flip ? 'right' : 'left'}>
        <span className="scale-post" /><span className="scale-beam" />
        {sides.map((side, i) => (
          <button
            type="button"
            key={side.label}
            className={`pan${guess === i ? ' is-chosen' : ''}`}
            disabled={done || guess !== null}
            onClick={() => choose(i)}
          >
            <Pic of={side.picture} /><span>{side.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
