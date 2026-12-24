import { useEffect, useRef, useState } from 'react';
import { vars } from '../farm/touch';
import { OrderStep } from '../market/kitchen';
import { Pic } from '../market/Parts';
import { LinkStep, OneStep, PairsStep } from '../market/table';
import { AdaSays, AgePicker } from '../school/HallParts';
import { useLevel } from '../school/hooks';
import Lesson from '../school/Lesson';
import type { StepActions } from '../school/Lesson';
import { readVisits, visitsTo } from '../school/progress';
import { hush, say } from '../school/voice';
import { ArtView } from './ArtView';
import { ALL_GAMES, ART_GAMES, FULL_PARK, FUN_GAMES, MORE, RIDES, TAKE_HOME_FUN, WELCOME, buildFun } from './content';
import type { FunId, FunStep } from './content';
import { readGallery } from './gallery';
import { BandStep, DanceStep, DriveStep, FlipStep, HopStep, KickStep, PowerStep, PulseStep, SaysStep, SowStep, ThreeStep } from './moves';
import { CopyStep, CupsStep, FitStep, JigsawStep, LightsStep, QuizStep, TurnStep } from './puzzles';
import { hit } from './sound';
import { DrawStep, MixStep, PaintStep, ShadesStep, SplatStep, TraceStep } from './studio';
import '../market/market.css';
import '../market/old.css';
import './fun.css';

/** Fun Park: games on one side and the Art Corner on the other. Every finished game brings something new to the child's own park. */
export function FunHall({ onOpen }: { onOpen: (game: FunId) => void }) {
  const level = useLevel();
  const [visits] = useState(readVisits);
  const [gallery] = useState(readGallery);
  const played = ALL_GAMES.reduce((sum, { id }) => sum + ([0, 1, 2] as const).reduce<number>((all, at) => all + visitsTo(visits, `fun-${id}`, at), 0), 0);
  const [lines] = useState(() => [played >= RIDES.length ? FULL_PARK : played ? MORE : WELCOME]);
  const [moved, setMoved] = useState({ ride: -1, n: 0 });
  const [large, setLarge] = useState<number | null>(null);
  const corner = useRef<HTMLHeadingElement>(null);
  // the game that glows: the one this age has visited least
  const here = ALL_GAMES.map(({ id }) => visitsTo(visits, `fun-${id}`, level));
  const next = here.indexOf(Math.min(...here));

  useEffect(() => {
    say(...lines);
    return hush;
  }, [lines]);

  const booth = (game: (typeof ALL_GAMES)[number], i: number) => (
    <button type="button" key={game.id} className={`p-booth${i === next ? ' is-next' : ''}`} style={vars({ '--color': game.color })} onClick={() => onOpen(game.id)}>
      <span className="p-roof" aria-hidden="true" />
      <span className="p-window"><Pic of={game.picture} /></span>
      {here[i] > 0 && <span className="door-star" role="img" aria-label="Finished">⭐</span>}
      <strong>{game.title}</strong>
      <span className="p-about">{game.description}</span>
    </button>
  );
  return (
    <section className="activity-section school-hall fun-hall">
      <AdaSays lines={lines} />
      <AgePicker />
      <div className="p-park">
        <div className="p-ground">
          {RIDES.map((ride, i) => {
            const style = vars({ '--x': `${ride.x}%`, '--y': `${ride.y}%`, '--w': `${ride.w}%` });
            if (i >= played) return <span key={ride.name} className="p-ride is-empty" style={style} aria-hidden="true" />;
            return (
              <button type="button" key={ride.name} aria-label={ride.name} className={`p-ride${i === played - 1 ? ' is-new' : ''}`} style={style} onClick={() => { setMoved({ ride: i, n: moved.n + 1 }); hit('flute', 1, 0.7 + (i % 6) * 0.14); }}>
                <span key={moved.ride === i ? moved.n : 0} className={moved.ride === i ? `does-${ride.move}` : ''}><Pic of={ride.picture} /></span>
              </button>
            );
          })}
        </div>
        <p><b>My park</b> {Math.min(played, RIDES.length)} of {RIDES.length}</p>
      </div>
      <button type="button" className="p-to-art" onClick={() => corner.current?.scrollIntoView({ behavior: 'smooth' })}><span aria-hidden="true">🎨</span>Go to the Art Corner</button>
      <div className="p-booths">{FUN_GAMES.map(booth)}</div>
      <div className="p-corner">
        <h2 ref={corner}>Art Corner</h2>
        <div className="p-booths">{ART_GAMES.map((game, i) => booth(game, FUN_GAMES.length + i))}</div>
        {gallery.length > 0 && (
          <>
            <h3>My gallery</h3>
            <div className="p-gallery">
              {gallery.map((art, i) => <button type="button" key={i} className={`p-framed${large === i ? ' is-large' : ''}`} aria-label={large === i ? 'Make it small' : 'Look closer'} onClick={() => setLarge(large === i ? null : i)}><ArtView art={art} /></button>)}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function renderStep(step: FunStep, actions: StepActions) {
  switch (step.kind) {
    case 'quiz': return <QuizStep {...actions} step={step} />;
    case 'jigsaw': return <JigsawStep {...actions} step={step} />;
    case 'turn': return <TurnStep {...actions} step={step} />;
    case 'lights': return <LightsStep {...actions} step={step} />;
    case 'cups': return <CupsStep {...actions} step={step} />;
    case 'fit': return <FitStep {...actions} step={step} />;
    case 'band': return <BandStep {...actions} step={step} />;
    case 'copy': return <CopyStep {...actions} step={step} />;
    case 'pulse': return <PulseStep {...actions} step={step} />;
    case 'hop': return <HopStep {...actions} step={step} />;
    case 'sow': return <SowStep {...actions} step={step} />;
    case 'three': return <ThreeStep {...actions} step={step} />;
    case 'kick': return <KickStep {...actions} step={step} />;
    case 'power': return <PowerStep {...actions} step={step} />;
    case 'dance': return <DanceStep {...actions} step={step} />;
    case 'drive': return <DriveStep {...actions} step={step} />;
    case 'says': return <SaysStep {...actions} step={step} />;
    case 'flip': return <FlipStep {...actions} step={step} />;
    case 'paint': return <PaintStep {...actions} step={step} />;
    case 'draw': return <DrawStep {...actions} step={step} />;
    case 'trace': return <TraceStep {...actions} step={step} />;
    case 'mix': return <MixStep {...actions} step={step} />;
    case 'shades': return <ShadesStep {...actions} step={step} />;
    case 'splat': return <SplatStep {...actions} step={step} />;
    case 'one': return <OneStep {...actions} step={step} />;
    case 'link': return <LinkStep {...actions} step={step} />;
    case 'pairs': return <PairsStep {...actions} step={step} />;
    case 'order': return <OrderStep {...actions} step={step} />;
  }
}

export function FunLesson({ game, onExit }: { game: FunId; onExit: () => void }) {
  const level = useLevel();
  return (
    <Lesson
      id={`fun-${game}`}
      level={level}
      build={(visit) => buildFun(game, level, visit)}
      renderStep={renderStep}
      takeHome={TAKE_HOME_FUN[game][level]}
      exitLabel="Back to Fun Park"
      onExit={onExit}
    />
  );
}
