import { useEffect, useRef, useState } from 'react';
import { OrderStep } from '../market/kitchen';
import { Pic } from '../market/Parts';
import { LinkStep, OneStep, PairsStep } from '../market/table';
import { AdaSays, AgePicker } from '../school/HallParts';
import { useLevel } from '../school/hooks';
import Lesson from '../school/Lesson';
import type { StepActions } from '../school/Lesson';
import { readVisits, visitsTo } from '../school/progress';
import { hush, say } from '../school/voice';
import { AskStep, BookStep, BuildStep, RetellStep } from './book';
import { FOUND, FULL_SHELF, STORY_GAMES, TAKE_HOME_STORY, WELCOME, buildBook, buildStory, levelOf, toStory } from './content';
import type { StoryId, StoryStep } from './content';
import { readMine } from './mine';
import { BeatsStep, BreatheStep, CoverStep, MakeStep, MouldStep, PlaceStep } from './play';
import { Scene } from './Scene';
import { STORIES } from './stories';
import type { Story } from './stories';
import '../market/market.css';
import '../market/old.css';
import './story.css';

/** Storyland: eight tales under the big tree, and the child's own shelf. Every finished game puts one book on it. */
export function StoryHall({ onOpen }: { onOpen: (game: StoryId, book?: string) => void }) {
  const level = useLevel();
  const [visits] = useState(readVisits);
  const played = STORY_GAMES.reduce((sum, { id }) => sum + ([0, 1, 2] as const).reduce<number>((all, at) => all + visitsTo(visits, `story-${id}`, at), 0), 0);
  const [mine] = useState(() => toStory(readMine()));
  const [lines] = useState(() => [played >= STORIES.length ? FULL_SHELF : played ? FOUND : WELCOME]);
  const shelf = useRef<HTMLDivElement>(null);
  // the game that glows: the one this age has visited least
  const here = STORY_GAMES.map(({ id }) => visitsTo(visits, `story-${id}`, level));
  const next = here.indexOf(Math.min(...here));

  useEffect(() => {
    say(...lines);
    return hush;
  }, [lines]);

  const book = (story: Story, extra = '') => (
    <button type="button" key={story.id} className={`t-book-on-shelf${extra}`} style={{ background: story.color }} onClick={() => onOpen('time', story.id)}>
      <Scene of={story.cover} /><b>{story.title}</b>
    </button>
  );
  return (
    <section className="activity-section school-hall story-hall">
      <AdaSays lines={lines} />
      <AgePicker />
      {(played > 0 || mine) && (
        <button type="button" className="t-to-shelf" onClick={() => shelf.current?.scrollIntoView({ behavior: 'smooth' })}><span aria-hidden="true">📚</span>My bookshelf</button>
      )}
      <div className="t-tales">
        {STORY_GAMES.map((game, i) => (
          <button type="button" key={game.id} className={`t-tale${i === next ? ' is-next' : ''}`} onClick={() => onOpen(game.id)}>
            <span className="t-window"><Pic of={game.picture} /></span>
            <span className="t-badge" aria-hidden="true">{game.emoji}</span>
            {here[i] > 0 && <span className="door-star" role="img" aria-label="Finished">⭐</span>}
            <strong>{game.title}</strong>
            <span className="t-about">{game.description}</span>
          </button>
        ))}
      </div>
      <div className="t-shelf" ref={shelf}>
        <h2>My bookshelf</h2>
        <p>{Math.min(played, STORIES.length)} of {STORIES.length} books</p>
        <div className="t-books">
          {mine && book(mine, ' is-mine')}
          {STORIES.map((story, i) => (i < played ? book(story, i === played - 1 ? ' is-new' : '') : <span key={story.id} className="t-book-on-shelf is-empty"><span role="img" aria-label="Not here yet">?</span></span>))}
        </div>
      </div>
    </section>
  );
}

function renderStep(step: StoryStep, actions: StepActions) {
  switch (step.kind) {
    case 'book': return <BookStep {...actions} step={step} />;
    case 'retell': return <RetellStep {...actions} step={step} />;
    case 'ask': return <AskStep {...actions} step={step} />;
    case 'beats': return <BeatsStep {...actions} step={step} />;
    case 'build': return <BuildStep {...actions} step={step} />;
    case 'mould': return <MouldStep {...actions} step={step} />;
    case 'breathe': return <BreatheStep {...actions} step={step} />;
    case 'make': return <MakeStep {...actions} step={step} />;
    case 'cover': return <CoverStep {...actions} step={step} />;
    case 'place': return <PlaceStep {...actions} step={step} />;
    case 'one': return <OneStep {...actions} step={step} />;
    case 'link': return <LinkStep {...actions} step={step} />;
    case 'pairs': return <PairsStep {...actions} step={step} />;
    case 'order': return <OrderStep {...actions} step={step} />;
  }
}

export function StoryLesson({ game, book, onExit }: { game: StoryId; book?: string; onExit: () => void }) {
  const level = useLevel();
  // a book from the shelf is only read; it does not count as a finished game
  const [chosen] = useState(() => (book === 'mine' ? toStory(readMine()) : STORIES.find((story) => story.id === book)));
  return (
    <Lesson
      id={chosen ? `book-${chosen.id}` : `story-${game}`}
      level={level}
      build={(visit) => (chosen ? buildBook(chosen) : buildStory(game, level, visit))}
      renderStep={renderStep}
      takeHome={TAKE_HOME_STORY[game][chosen ? levelOf(chosen) : level]}
      exitLabel="Back to Storyland"
      onExit={onExit}
    />
  );
}
