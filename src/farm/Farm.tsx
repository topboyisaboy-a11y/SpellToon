import { useEffect, useState } from 'react';
import { OrderStep } from '../market/kitchen';
import { Pic } from '../market/Parts';
import { KindsStep, LinkStep, OneStep, PairsStep } from '../market/table';
import { AdaSays, AgePicker } from '../school/HallParts';
import { useLevel } from '../school/hooks';
import Lesson from '../school/Lesson';
import type { StepActions } from '../school/Lesson';
import { readVisits, visitsTo } from '../school/progress';
import { PathStep } from '../school/steps';
import { hush, say } from '../school/voice';
import { FeedStep, LegsStep, MazeStep, PlaceStep, SliceStep } from './barn';
import { FARM_GAMES, GROWING, TAKE_HOME_FARM, WELCOME, buildFarm } from './content';
import type { FarmId, FarmStep } from './content';
import { AddStep, ChartStep, HideStep, MeasureStep, PlotStep, PullStep, RipeStep, ShakeStep } from './field';
import '../market/market.css';
import '../market/old.css';
import './farm.css';

/** The farm: eight plots, one for each game. Every finished game makes its plot grow. */
export function FarmHall({ onOpen }: { onOpen: (game: FarmId) => void }) {
  const level = useLevel();
  const [visits] = useState(readVisits);
  const grown = FARM_GAMES.map(({ id }) => ([0, 1, 2] as const).reduce<number>((sum, at) => sum + visitsTo(visits, `farm-${id}`, at), 0));
  const [line] = useState(() => (grown.some(Boolean) ? GROWING : WELCOME));
  // the plot that glows: the one this age has visited least
  const here = FARM_GAMES.map(({ id }) => visitsTo(visits, `farm-${id}`, level));
  const next = here.indexOf(Math.min(...here));

  useEffect(() => {
    say(line);
    return hush;
  }, [line]);

  return (
    <section className="activity-section school-hall farm-hall">
      <AdaSays lines={[line]} />
      <AgePicker />
      <div className="f-field">
        {FARM_GAMES.map((game, i) => {
          const stage = Math.min(grown[i], 3);
          return (
            <button type="button" key={game.id} data-stage={stage} className={`f-bed${i === next ? ' is-next' : ''}`} onClick={() => onOpen(game.id)}>
              <span className="f-growing"><Pic of={stage === 3 ? `farm/${game.crop}` : `farm/stage-${stage}.svg`} /></span>
              <span className="f-badge" aria-hidden="true">{game.emoji}</span>
              {here[i] > 0 && <span className="door-star" role="img" aria-label="Finished">⭐</span>}
              <strong>{game.title}</strong>
              <span className="f-about">{game.description}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function renderStep(step: FarmStep, actions: StepActions) {
  switch (step.kind) {
    case 'plot': return <PlotStep {...actions} step={step} />;
    case 'chart': return <ChartStep {...actions} step={step} />;
    case 'ripe': return <RipeStep {...actions} step={step} />;
    case 'shake': return <ShakeStep {...actions} step={step} />;
    case 'add': return <AddStep {...actions} step={step} />;
    case 'hide': return <HideStep {...actions} step={step} />;
    case 'slice': return <SliceStep {...actions} step={step} />;
    case 'place': return <PlaceStep {...actions} step={step} />;
    case 'pull': return <PullStep {...actions} step={step} />;
    case 'measure': return <MeasureStep {...actions} step={step} />;
    case 'path': return <PathStep {...actions} step={step} />;
    case 'maze': return <MazeStep {...actions} step={step} />;
    case 'feed': return <FeedStep {...actions} step={step} />;
    case 'legs': return <LegsStep {...actions} step={step} />;
    case 'one': return <OneStep {...actions} step={step} />;
    case 'link': return <LinkStep {...actions} step={step} />;
    case 'kinds': return <KindsStep {...actions} step={step} />;
    case 'pairs': return <PairsStep {...actions} step={step} />;
    case 'order': return <OrderStep {...actions} step={step} />;
  }
}

export function FarmLesson({ game, onExit }: { game: FarmId; onExit: () => void }) {
  const level = useLevel();
  return (
    <Lesson
      id={`farm-${game}`}
      level={level}
      build={(visit) => buildFarm(game, level, visit)}
      renderStep={renderStep}
      takeHome={TAKE_HOME_FARM[game][level]}
      exitLabel="Back to the farm"
      onExit={onExit}
    />
  );
}
