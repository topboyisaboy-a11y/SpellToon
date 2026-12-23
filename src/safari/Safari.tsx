import { useEffect, useRef, useState } from 'react';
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
import { ANIMALS, BOOK, FOUND, FULL_BOOK, SAFARI_GAMES, TAKE_HOME_SAFARI, WELCOME, buildSafari, meet, photo } from './content';
import type { AnimalId, SafariId, SafariStep } from './content';
import { HearStep, HomeStep, PeekStep, TrailStep } from './tracks';
import { GatherStep, LitterStep, MoreStep, PoolStep, ScrubStep, TorchStep } from './wild';
import '../market/market.css';
import '../market/old.css';
import './safari.css';

/** The safari: a trail with eight stops, and the child's own book. Every finished game puts one real animal in it. */
export function SafariHall({ onOpen }: { onOpen: (game: SafariId) => void }) {
  const level = useLevel();
  const [visits] = useState(readVisits);
  const played = SAFARI_GAMES.reduce((sum, { id }) => sum + ([0, 1, 2] as const).reduce<number>((all, at) => all + visitsTo(visits, `safari-${id}`, at), 0), 0);
  const [lines, setLines] = useState(() => [played >= BOOK.length ? FULL_BOOK : played ? FOUND : WELCOME]);
  const [open, setOpen] = useState<AnimalId | null>(null);
  const book = useRef<HTMLDivElement>(null);
  const newest = BOOK[Math.min(played, BOOK.length) - 1];
  // the stop that glows: the one this age has visited least
  const here = SAFARI_GAMES.map(({ id }) => visitsTo(visits, `safari-${id}`, level));
  const next = here.indexOf(Math.min(...here));

  useEffect(() => {
    say(...lines);
    return hush;
  }, [lines]);

  return (
    <section className="activity-section school-hall safari-hall">
      <AdaSays lines={lines} />
      <AgePicker />
      {newest && (
        <button type="button" className="s-to-book" onClick={() => book.current?.scrollIntoView({ behavior: 'smooth' })}>
          <Pic of={photo(newest)} />My animal book
        </button>
      )}
      <div className="s-stops">
        {SAFARI_GAMES.map((game, i) => (
          <button type="button" key={game.id} className={`s-stop${i === next ? ' is-next' : ''}`} onClick={() => onOpen(game.id)}>
            <span className="s-window"><Pic of={game.picture} /></span>
            <span className="s-badge" aria-hidden="true">{game.emoji}</span>
            {here[i] > 0 && <span className="door-star" role="img" aria-label="Finished">⭐</span>}
            <strong>{game.title}</strong>
            <span className="s-about">{game.description}</span>
          </button>
        ))}
      </div>
      <div className="s-book" ref={book}>
        <h2>My animal book</h2>
        <p>{open ? ANIMALS[open].fact : `${Math.min(played, BOOK.length)} of ${BOOK.length} animals found`}</p>
        <div className="s-pages">
          {BOOK.map((id, i) => (i < played ? (
            <button type="button" key={id} className={`s-card${i === played - 1 ? ' is-new' : ''}`} aria-pressed={open === id} onClick={() => { setOpen(id); setLines(meet(id)); }}>
              <Pic of={photo(id)} /><b>{ANIMALS[id].name}</b>
            </button>
          ) : (
            <span key={id} className="s-card is-empty"><span role="img" aria-label="Not found yet">?</span></span>
          )))}
        </div>
      </div>
    </section>
  );
}

function renderStep(step: SafariStep, actions: StepActions) {
  switch (step.kind) {
    case 'hear': return <HearStep {...actions} step={step} />;
    case 'peek': return <PeekStep {...actions} step={step} />;
    case 'trail': return <TrailStep {...actions} step={step} />;
    case 'home': return <HomeStep {...actions} step={step} />;
    case 'torch': return <TorchStep {...actions} step={step} />;
    case 'gather': return <GatherStep {...actions} step={step} />;
    case 'pool': return <PoolStep {...actions} step={step} />;
    case 'more': return <MoreStep {...actions} step={step} />;
    case 'litter': return <LitterStep {...actions} step={step} />;
    case 'scrub': return <ScrubStep {...actions} step={step} />;
    case 'path': return <PathStep {...actions} step={step} />;
    case 'one': return <OneStep {...actions} step={step} />;
    case 'link': return <LinkStep {...actions} step={step} />;
    case 'kinds': return <KindsStep {...actions} step={step} />;
    case 'pairs': return <PairsStep {...actions} step={step} />;
    case 'order': return <OrderStep {...actions} step={step} />;
  }
}

export function SafariLesson({ game, onExit }: { game: SafariId; onExit: () => void }) {
  const level = useLevel();
  return (
    <Lesson
      id={`safari-${game}`}
      level={level}
      build={(visit) => buildSafari(game, level, visit)}
      renderStep={renderStep}
      takeHome={TAKE_HOME_SAFARI[game][level]}
      exitLabel="Back to the safari"
      onExit={onExit}
    />
  );
}
