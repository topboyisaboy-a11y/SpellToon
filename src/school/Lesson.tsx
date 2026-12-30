import { useContext, useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { fanfare } from '../engine/ehaan/shell/audio/feedback';
import { addStars } from '../components/stars';
import { noteFinish } from '../family/store';
import { GameProgress } from '../games/GameKit';
import { TripActions } from '../trip/actions';
import { finishStop } from '../trip/trip';
import { PRAISE } from './content';
import type { Level } from './content';
import { AdaSays } from './HallParts';
import { finishVisit, readVisits, visitsTo } from './progress';
import { SOUND, hush, say } from './voice';
import './school.css';

export interface StepActions {
  done: boolean;
  /** Aunty Ada says this, and it shows in her speech bubble. */
  tell: (...lines: string[]) => void;
  /** Says something quickly without changing the bubble. */
  voice: (...lines: string[]) => void;
  /** The step is finished; the Next button appears. */
  win: (...lines: string[]) => void;
}

interface LessonProps<S> {
  /** Names the lesson when counting how often it has been finished. */
  id: string;
  level: Level;
  build: (visit: number) => S[];
  renderStep: (step: S, actions: StepActions) => ReactNode;
  /** Something to do away from the screen, with someone at home. */
  takeHome: string;
  exitLabel: string;
  onExit: () => void;
  onFinish?: () => void;
}

const Confetti = () => (
  <div className="confetti" aria-hidden="true">
    {Array.from({ length: 18 }, (_, i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}
  </div>
);

/** A few short steps led by Aunty Ada, then a star and something to try at home. */
export default function Lesson<S extends { kind: string }>(
  { id, level, build, renderStep, takeHome, exitLabel, onExit, onFinish }: LessonProps<S>,
) {
  const [visit, setVisit] = useState(() => visitsTo(readVisits(), id, level));
  const [steps, setSteps] = useState(() => build(visit));
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);
  const [lines, setLines] = useState<string[]>([]);
  const [after, setAfter] = useState<ReturnType<typeof finishStop>>(null); // what today's trip has next
  const trip = useContext(TripActions);
  const finished = index === steps.length;

  useEffect(() => hush, []);

  function tell(...next: string[]) {
    setLines(next.filter((line) => !line.startsWith(SOUND)));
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
    finishVisit(id, level);
    addStars(1);
    setAfter(finishStop(id, level));
    noteFinish(id, level);
    onFinish?.();
    fanfare();
    // the board shows the take-home task large, so the bubble only needs the praise
    const praise = PRAISE[visit % PRAISE.length];
    setLines([praise]);
    say(praise, takeHome);
  }

  function again() {
    setVisit(visit + 1);
    setSteps(build(visit + 1));
    setIndex(0);
    setAfter(null);
  }

  return (
    <div className="lesson" data-step={finished ? 'finished' : steps[index].kind}>
      <GameProgress label={finished ? 'All done!' : `${index + 1} of ${steps.length}`} value={(index + (done ? 1 : 0)) / steps.length} />
      <AdaSays lines={lines} spoken={finished ? [...lines, takeHome] : lines} happy={done || finished} />
      {finished ? (
        <div className="room-board lesson-end">
          <span className="room-emoji is-dancing">⭐</span>
          <h2>You won a star!</h2>
          <p><strong>Now try this at home</strong>{takeHome}</p>
        </div>
      ) : (
        <Step key={`${visit}-${index}`}>{renderStep(steps[index], { done, tell, voice: say, win })}</Step>
      )}
      {(done || finished) && <Confetti key={index} />}
      <div className="lesson-dock">
        {finished ? (
          <>
            {after === 'stamp' && <button type="button" className="game-button is-next" onClick={trip.getStamp}>Get my stamp!</button>}
            {after && after !== 'stamp' && <button type="button" className="game-button is-next" onClick={() => trip.go(after.next)}>Next stop ➜</button>}
            {!after && <button type="button" className="game-button" onClick={onExit}>{exitLabel}</button>}
            <button type="button" className="game-button is-quiet" onClick={again}>Play again</button>
          </>
        ) : done && <button type="button" className="game-button is-next" onClick={next}>Next ➜</button>}
      </div>
    </div>
  );
}

/** Gives each step its own key, so nothing carries over from the one before. */
const Step = ({ children }: { children: ReactNode }) => <>{children}</>;
