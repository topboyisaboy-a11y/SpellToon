import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { AdaSays, AgePicker } from '../school/HallParts';
import { useLevel } from '../school/hooks';
import Lesson from '../school/Lesson';
import type { StepActions } from '../school/Lesson';
import { readVisits, visitsTo } from '../school/progress';
import { hush, say } from '../school/voice';
import { FILL_BASKET, ITEMS, LETS_COOK, STALLS, TAKE_HOME, buildStall, vegetables, welcome } from './content';
import type { LessonId, MarketStep } from './content';
import { DesignStep, DressStep, MirrorStep, SameStep } from './cloth';
import { AskStep, MixStep, OrderStep, ServeStep, StirStep, WashStep } from './kitchen';
import { CutStep, EatStep, FishStep, PoundStep, RowsStep, ShareStep, TrayStep } from './counter';
import { FillStep, HowManyStep, JarsStep, ScaleStep } from './measuring';
import { MissingStep, RecallStep } from './memory';
import { ChangeStep, MatchStep, PayStep, PriceStep, TotalStep } from './money';
import { OLD_GAMES } from './old';
import { Pic } from './Parts';
import { CountStep, GatherStep, PatternStep, SortStep, StacksStep, TensStep } from './peppers';
import { KindsStep, LinkStep, OneStep, PairsStep, PeekStep, PlateStep, ShadowStep } from './table';
import { buy, nextTrip, today } from './trip';
import './market.css';
import './old.css';

/** The market: today's shopping list, then the stalls and the other games. */
export function MarketHall({ onOpen }: { onOpen: (title: string) => void }) {
  const level = useLevel();
  const [visits] = useState(readVisits);
  const [{ dish, list, basket, full, next }] = useState(today);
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
            className={`stall${stall.id === next ? ' is-next' : ''}`}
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
      <h2 className="more-title">More market games</h2>
      <div className="more-games">
        {OLD_GAMES.map((game) => (
          <button type="button" key={game.id} onClick={() => onOpen(game.title)}>
            <span aria-hidden="true">{game.emoji}</span>{game.title}
            {visitsTo(visits, game.id, level) > 0 && <span className="door-star" role="img" aria-label="Finished">⭐</span>}
          </button>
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
    case 'sort': return <SortStep {...actions} step={step} />;
    case 'gather': return <GatherStep {...actions} step={step} />;
    case 'count': return <CountStep {...actions} step={step} />;
    case 'tens': return <TensStep {...actions} step={step} />;
    case 'stacks': return <StacksStep {...actions} step={step} />;
    case 'pattern': return <PatternStep {...actions} step={step} />;
    case 'same': return <SameStep {...actions} step={step} />;
    case 'dress': return <DressStep {...actions} step={step} />;
    case 'mirror': return <MirrorStep {...actions} step={step} />;
    case 'design': return <DesignStep {...actions} step={step} />;
    case 'recall': return <RecallStep {...actions} step={step} />;
    case 'one': return <OneStep {...actions} step={step} />;
    case 'shadow': return <ShadowStep {...actions} step={step} />;
    case 'link': return <LinkStep {...actions} step={step} />;
    case 'pairs': return <PairsStep {...actions} step={step} />;
    case 'peek': return <PeekStep {...actions} step={step} />;
    case 'kinds': return <KindsStep {...actions} step={step} />;
    case 'plate': return <PlateStep {...actions} step={step} />;
    case 'tray': return <TrayStep {...actions} step={step} />;
    case 'share': return <ShareStep {...actions} step={step} />;
    case 'fish': return <FishStep {...actions} step={step} />;
    case 'eat': return <EatStep {...actions} step={step} />;
    case 'rows': return <RowsStep {...actions} step={step} />;
    case 'pound': return <PoundStep {...actions} step={step} />;
    case 'cut': return <CutStep {...actions} step={step} />;
    case 'missing': return <MissingStep {...actions} step={step} />;
  }
}

/** One visit to a stall. What was bought goes in the basket; a cooked meal ends the trip. */
export function MarketLesson({ stall, onExit }: { stall: LessonId; onExit: () => void }) {
  const level = useLevel();

  function finish() {
    const { dish } = today();
    if (stall === 'veg') buy(...vegetables(dish));
    else if (stall === 'naira') buy(...dish.shop);
    else if (stall === 'measure') buy(dish.grain);
    else if (stall === 'kitchen') nextTrip();
  }

  return (
    <Lesson
      id={stall}
      level={level}
      build={(visit) => {
        const { dish, basket } = today();
        return buildStall(stall, level, visit, dish, basket);
      }}
      renderStep={renderStep}
      takeHome={TAKE_HOME[stall][level]}
      exitLabel="Back to market"
      onExit={onExit}
      onFinish={finish}
    />
  );
}
