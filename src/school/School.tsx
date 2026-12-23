import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { HELLO, ROOMS, TAKE_HOME, buildLesson } from './content';
import type { RoomId, Step } from './content';
import { AdaSays, AgePicker } from './HallParts';
import { useLevel } from './hooks';
import Lesson from './Lesson';
import type { StepActions } from './Lesson';
import { readVisits, visitsTo } from './progress';
import {
  BalloonStep, BoardStep, ChooseStep, ExperimentStep, FactStep, FlagStep, LetterStep, PairsStep, PathStep, SpellStep, SumStep,
} from './steps';
import { hush, say } from './voice';

/** The corridor: choose your age, then a classroom door. */
export function SchoolHall({ onOpen }: { onOpen: (room: RoomId) => void }) {
  const level = useLevel();
  const [visits] = useState(readVisits);

  useEffect(() => {
    say(HELLO);
    return hush;
  }, []);

  return (
    <section className="activity-section school-hall">
      <AdaSays lines={[HELLO]} />
      <AgePicker />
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

function renderStep(step: Step, actions: StepActions) {
  switch (step.kind) {
    case 'path': return <PathStep {...actions} step={step} />;
    case 'letter': return <LetterStep {...actions} step={step} />;
    case 'choose': return <ChooseStep {...actions} step={step} />;
    case 'spell': return <SpellStep {...actions} step={step} />;
    case 'board': return <BoardStep {...actions} step={step} />;
    case 'sum': return <SumStep {...actions} step={step} />;
    case 'experiment': return <ExperimentStep {...actions} step={step} />;
    case 'flag': return <FlagStep {...actions} step={step} />;
    case 'fact': return <FactStep {...actions} step={step} />;
    case 'balloons': return <BalloonStep {...actions} step={step} />;
    case 'pairs': return <PairsStep {...actions} step={step} />;
  }
}

/** One visit to a classroom. */
export function SchoolLesson({ room, onExit }: { room: RoomId; onExit: () => void }) {
  const level = useLevel();
  return (
    <Lesson
      id={room}
      level={level}
      build={(visit) => buildLesson(room, level, visit)}
      renderStep={renderStep}
      takeHome={TAKE_HOME[room][level]}
      exitLabel="Back to school"
      onExit={onExit}
    />
  );
}
