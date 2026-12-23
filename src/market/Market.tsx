import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { AdaSays, AgePicker } from '../school/HallParts';
import { useLevel } from '../school/hooks';
import Lesson from '../school/Lesson';
import type { StepActions } from '../school/Lesson';
import { readVisits, visitsTo } from '../school/progress';
import { hush, say } from '../school/voice';
import { FILL_BASKET, ITEMS, LETS_COOK, STALLS, TAKE_HOME, buildStall, welcome } from './content';
import type { MarketStep, StallId } from './content';
import { AskStep, MixStep, OrderStep, ServeStep, StirStep, WashStep } from './kitchen';
import { FillStep, HowManyStep, JarsStep, ScaleStep } from './measuring';
import { ChangeStep, MatchStep, PayStep, PriceStep, TotalStep } from './money';
import { Pic } from './Parts';
import { buy, nextTrip, today } from './trip';
import './market.css';

interface Game { title: string; emoji: string }

/** The market: today's shopping list, then the stalls. */
export function MarketHall({ games, onOpen }: { games: Game[]; onOpen: (title: string) => void }) {
  const level = useLevel();
  const [visits] = useState(readVisits);
  const [{ dish, list, basket, full }] = useState(today);
  const [lines] = useState(() => (full ? [LETS_COOK] : basket.length ? [FILL_BASKET] : [welcome(dish), FILL_BASKET]));

  useEffect(() => {
    say(...lines);
    return hush;
  }, [lines]);

  return (
    <section className="activity-section school-hall market-hall">
      <AdaSays lines={lines} />
      <AgePicker />
      <div className="shopping" aria-label={`Shopping list for ${dish.name}`}>
        <strong>{dish.name[0].toUpperCase() + dish.name.slice(1)}</strong>
        <ul>
          {list.map((item) => (
            <li key={item} className={basket.includes(item) ? 'is-bought' : ''}>
              <Pic of={`${item}.webp`} /><span>{ITEMS[item]}</span>
              {basket.includes(item) && <b role="img" aria-label="In the basket">✓</b>}
            </li>
          ))}
        </ul>
      </div>
      <div className="stalls">
        {STALLS.map((stall) => (
          <button
            type="button"
            key={stall.id}
            className={`stall${full && stall.id === 'kitchen' ? ' is-next' : ''}`}
            style={{ '--stall': stall.color } as CSSProperties}
            onClick={() => onOpen(stall.title)}
          >
            <span className="stall-roof" />
            <span className="stall-emoji">{stall.emoji}</span>
            {visitsTo(visits, stall.id, level) > 0 && <span className="door-star" role="img" aria-label="Finished">⭐</span>}
            <strong>{stall.title}</strong>
            <span className="stall-text">{stall.description}</span>
          </button>
        ))}
      </div>
      <h2 className="more-title">More food games</h2>
      <div className="more-games">
        {games.map((game) => (
          <button type="button" key={game.title} onClick={() => onOpen(game.title)}><span aria-hidden="true">{game.emoji}</span>{game.title}</button>
        ))}
      </div>
    </section>
  );
}

function renderStep(step: MarketStep, actions: StepActions) {
  switch (step.kind) {
    case 'match': return <MatchStep {...actions} step={step} />;
    case 'pay': return <PayStep {...actions} step={step} />;
    case 'price': return <PriceStep {...actions} step={step} />;
    case 'total': return <TotalStep {...actions} step={step} />;
    case 'change': return <ChangeStep {...actions} step={step} />;
    case 'jars': return <JarsStep {...actions} step={step} />;
    case 'fill': return <FillStep {...actions} step={step} />;
    case 'howmany': return <HowManyStep {...actions} step={step} />;
    case 'scale': return <ScaleStep {...actions} step={step} />;
    case 'wash': return <WashStep {...actions} step={step} />;
    case 'mix': return <MixStep {...actions} step={step} />;
    case 'stir': return <StirStep {...actions} step={step} />;
    case 'order': return <OrderStep {...actions} step={step} />;
    case 'ask': return <AskStep {...actions} step={step} />;
    case 'serve': return <ServeStep {...actions} step={step} />;
  }
}

/** One visit to a stall. What was bought goes in the basket; a cooked meal ends the trip. */
export function MarketLesson({ stall, onExit }: { stall: StallId; onExit: () => void }) {
  const level = useLevel();

  function finish() {
    const { dish } = today();
    if (stall === 'naira') buy(...dish.shop);
    else if (stall === 'measure') buy(dish.grain);
    else nextTrip();
  }

  return (
    <Lesson
      id={stall}
      level={level}
      build={(visit) => {
        const { dish, full } = today();
        return buildStall(stall, level, visit, dish, full);
      }}
      renderStep={renderStep}
      takeHome={TAKE_HOME[stall][level]}
      exitLabel="Back to market"
      onExit={onExit}
      onFinish={finish}
    />
  );
}
