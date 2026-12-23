import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { fanfare } from '../engine/ehaan/shell/audio/feedback';
import { addStars } from '../components/stars';
import { GameProgress } from '../games/GameKit';
import { useGameSettings } from '../settings/gameSettings';
import AuntyAda from './AuntyAda';
import { AGES, HELLO, PRAISE, ROOMS, TAKE_HOME, buildLesson } from './content';
import type { RoomId, Step } from './content';
import { finishVisit, readVisits, visitsTo } from './progress';
import {
  BalloonStep, BoardStep, ChooseStep, ExperimentStep, FactStep, FlagStep, LetterStep, PairsStep, PathStep, SpellStep, SumStep,
} from './steps';
import type { StepProps } from './steps';
import { hush, say } from './voice';
import './school.css';

function useLevel() {
  const difficulty = useGameSettings((s) => s.difficulty);
  return AGES.find((age) => age.difficulty === difficulty)!.level;
}

/** The corridor: choose your age, then a classroom door. */
export function SchoolHall({ onOpen }: { onOpen: (room: RoomId) => void }) {
  const level = useLevel();
  const setDifficulty = useGameSettings((s) => s.setDifficulty);
  const [visits] = useState(readVisits);

  useEffect(() => {
    say(HELLO);
    return hush;
  }, []);

  return (
    <section className="activity-section school-hall">
      <div className="ada-row">
        <button type="button" className="ada-button" aria-label="Hear it again" onClick={() => say(HELLO)}><AuntyAda /></button>
        <p className="ada-bubble">{HELLO}</p>
      </div>
      <div className="ages" role="group" aria-label="How old are you?">
        <span>How old are you?</span>
        {AGES.map((age) => (
          <button type="button" key={age.level} aria-pressed={age.level === level} onClick={() => setDifficulty(age.difficulty)}>
            {age.label}
          </button>
        ))}
      </div>
      <div className="doors">
        {ROOMS.map((room) => {
          const finished = visitsTo(visits, room.id, level) > 0;
          return (
            <button type="button" key={room.id} className="door" style={{ '--door': room.color } as CSSProperties} onClick={() => onOpen(room.id)}>
              <span className="door-window">{room.emoji}</span>
              {finished && <span className="door-star" role="img" aria-label="Finished">⭐</span>}
              <strong>{room.title}</strong>
              <span className="door-text">{room.description}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function StepView(props: StepProps<Step['kind']>) {
  const { step } = props;
  switch (step.kind) {
    case 'path': return <PathStep {...props} step={step} />;
    case 'letter': return <LetterStep {...props} step={step} />;
    case 'choose': return <ChooseStep {...props} step={step} />;
    case 'spell': return <SpellStep {...props} step={step} />;
    case 'board': return <BoardStep {...props} step={step} />;
    case 'sum': return <SumStep {...props} step={step} />;
    case 'experiment': return <ExperimentStep {...props} step={step} />;
    case 'flag': return <FlagStep {...props} step={step} />;
    case 'fact': return <FactStep {...props} step={step} />;
    case 'balloons': return <BalloonStep {...props} step={step} />;
    case 'pairs': return <PairsStep {...props} step={step} />;
  }
}

const Confetti = () => (
  <div className="confetti" aria-hidden="true">
    {Array.from({ length: 18 }, (_, i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}
  </div>
);

/** One visit to a classroom: a few short steps, then something to try at home. */
export function SchoolLesson({ room, onExit }: { room: RoomId; onExit: () => void }) {
  const level = useLevel();
  const [visit, setVisit] = useState(() => visitsTo(readVisits(), room, level));
  const [steps, setSteps] = useState(() => buildLesson(room, level, visit));
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);
  const [lines, setLines] = useState<string[]>([]);
  const finished = index === steps.length;

  useEffect(() => hush, []);

  function tell(...next: string[]) {
    setLines(next);
    say(...next);
  }

  function win(...next: string[]) {
    setDone(true);
    fanfare();
    tell(PRAISE[index % PRAISE.length], ...next);
  }

  function next() {
    setDone(false);
    setIndex(index + 1);
    if (index + 1 < steps.length) return;
    finishVisit(room, level);
    addStars(1);
    fanfare();
    // the board shows the take-home task large, so the bubble only needs the praise
    const praise = PRAISE[visit % PRAISE.length];
    setLines([praise]);
    say(praise, TAKE_HOME[room][level]);
  }

  function again() {
    setVisit(visit + 1);
    setSteps(buildLesson(room, level, visit + 1));
    setIndex(0);
  }

  return (
    <div className="lesson" data-step={finished ? 'finished' : steps[index].kind}>
      <GameProgress label={finished ? 'All done!' : `${index + 1} of ${steps.length}`} value={(index + (done ? 1 : 0)) / steps.length} />
      <div className="ada-row">
        <button type="button" className="ada-button" aria-label="Hear it again" onClick={() => say(...lines, ...(finished ? [TAKE_HOME[room][level]] : []))}><AuntyAda happy={done || finished} /></button>
        <p className="ada-bubble" aria-live="polite">{lines.join(' ')}</p>
      </div>
      {finished ? (
        <div className="room-board lesson-end">
          <span className="room-emoji is-dancing">⭐</span>
          <h2>You won a star!</h2>
          <p><strong>Now try this at home</strong>{TAKE_HOME[room][level]}</p>
        </div>
      ) : (
        <StepView key={`${visit}-${index}`} step={steps[index]} done={done} tell={tell} voice={say} win={win} />
      )}
      {(done || finished) && <Confetti key={index} />}
      <div className="lesson-dock">
        {finished ? (
          <>
            <button type="button" className="game-button" onClick={onExit}>Back to school</button>
            <button type="button" className="game-button is-quiet" onClick={again}>Play again</button>
          </>
        ) : done && <button type="button" className="game-button is-next" onClick={next}>Next ➜</button>}
      </div>
    </div>
  );
}
