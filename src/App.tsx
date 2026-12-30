
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { useGLTF, useProgress } from '@react-three/drei';
import { ISLAND_URL, trackIslandDownload } from './components/islandDownload';
import IslandLoader from './components/IslandLoader';
import IslandMap from './components/IslandMap';
import PlaceScene from './components/PlaceScene';
import { readStars } from './components/stars';

import { SchoolHall, SchoolLesson } from './school/School';
import { ROOMS } from './school/content';
import { MarketHall, MarketLesson } from './market/Market';
import { STALLS } from './market/content';
import { OLD_GAMES } from './market/old';
import { FarmHall, FarmLesson } from './farm/Farm';
import { FARM_GAMES } from './farm/content';
import { SafariHall, SafariLesson } from './safari/Safari';
import { SAFARI_GAMES } from './safari/content';
import { StoryHall, StoryLesson } from './story/Story';
import { STORY_GAMES } from './story/content';
import { FunHall, FunLesson } from './fun/Fun';
import { ALL_GAMES } from './fun/content';
import Cinema from './cinema/Cinema';
import WhoPlays from './family/WhoPlays';
import { gameAt } from './family/lessons';
import { countOpening } from './family/count';
import { countTime, playedHere, sync, useHome, usePlayer } from './family/store';
import { readVisits } from './school/progress';
import { hush, say } from './school/voice';
import { TripActions } from './trip/actions';
import Passport from './trip/Passport';
import { GO_ON, LETS_GO } from './trip/stamps';
import { lookAgain, nextStop, useTrip } from './trip/trip';
import { HowOld, TripCard } from './trip/TripCard';
import './App.css';
import './PlacePage.css';
import './games/games.css';

type Activity = {
  /** A book taken from the shelf in Storyland. */
  book?: string;
  title: string;
  description: string;
  emoji: string;
};

type Destination = {
  id: string;
  name: string;
  description: string;
  /** The 3D scene at the top of the page. The cinema has its screen there. */
  model?: string;
  color: string;
  emoji: string;
  activities: Activity[];
};

const destinations: Destination[] = [
  {
    id: 'knowledge',
    name: 'Knowledge Village',
    description: 'A school for letters, numbers, science and our world.',
    model: '/models/spelltune_KnowledgeVillage.glb',
    color: '#477DEB',
    emoji: '📚',
    activities: ROOMS,
  },
  {
    id: 'market',
    name: 'Market Square',
    description: 'Shop, measure and cook, just like at a real market.',
    model: '/models/spelltune_MarketSquare.glb',
    color: '#F47745',
    emoji: '🛍️',
    activities: [
      ...STALLS,
      ...OLD_GAMES,
    ],
  },
  {
    id: 'safari',
    name: 'Safari Land',
    description: 'Meet wild animals and look after nature.',
    model: '/models/spelltune_SafariLand.glb',
    color: '#FFB52E',
    emoji: '🐘',
    activities: SAFARI_GAMES,
  },
  {
    id: 'farm',
    name: 'Green Farm',
    description: 'Plant, pick and care for the animals.',
    model: '/models/spelltune_GreenFarm.glb',
    color: '#16A56B',
    emoji: '🌱',
    activities: FARM_GAMES,
  },
  {
    id: 'story',
    name: 'Storyland',
    description: 'Listen to stories, read, and make your own.',
    model: '/models/spelltune_Storyland.glb',
    color: '#9675D8',
    emoji: '📖',
    activities: STORY_GAMES,
  },
  {
    id: 'fun',
    name: 'Fun Park',
    description: 'Puzzles, music, football, drawing and colours.',
    model: '/models/spelltune_FunPark.glb',
    color: '#E95C5C',
    emoji: '🎡',
    activities: ALL_GAMES,
  },
  {
    id: 'cinema',
    name: 'Little Cinema',
    description: 'Watch songs and cartoons made for children.',
    color: '#E0489C',
    emoji: '🍿',
    activities: [],
  },
];

const newHere = !playedHere(); // looked at before anything is played

function ModelLoading() {
  const { active } = useProgress();
  return active ? (
    <div className="model-loading">
      <div className="loading">Loading...</div>
    </div>
  ) : null;
}

export default function App() {
  const [selected, setSelected] = useState<Destination | null>(null);
  const [active, setActive] = useState<Destination | null>(null);
  const [playingActivity, setPlayingActivity] =
    useState<Activity | null>(null);
  const [entered, setEntered] = useState(false);
  const [homeSignal, setHomeSignal] = useState(0);
  const [stars, setStars] = useState(readStars);

  const player = usePlayer();
  const siblings = useHome((s) => (s.home?.kids.length ?? 0) > 1);
  const [asking, setAsking] = useState(siblings);

  // what is played here goes to the parent's account, and what was played on another device comes back
  useEffect(() => {
    const stop = useHome.subscribe(() => setStars(readStars()));
    void sync();
    return stop;
  }, []);
  useEffect(countTime, []);

  const returnToIsland = useCallback(() => {
    setStars(readStars());
    setPlayingActivity(null);
    setActive(null);
    setSelected(null);
    lookAgain(); // the day may have changed
  }, []);

  /* ---- today's trip ---- */
  const next = useTrip((s) => nextStop(s.trip));
  const [passport, setPassport] = useState<'look' | 'new' | null>(null);
  const [first, setFirst] = useState<string | null>(null); // the stop that waits until we know the child's age
  const trip = useMemo(() => ({
    go(id: string) {
      const at = gameAt(id);
      const place = destinations.find((d) => d.name === at?.place.name);
      const activity = place?.activities.find((item) => item.title === at?.game.title);
      if (!place || !activity) return;
      setSelected(null);
      setActive(place);
      setPlayingActivity(activity);
    },
    getStamp() {
      returnToIsland();
      setPassport('new');
    },
  }), [returnToIsland]);
  function invite() {
    const { trip: today } = useTrip.getState();
    if (nextStop(today)) say(today.done.length ? GO_ON : LETS_GO);
  }
  function start(id: string) {
    hush();
    if (!player && !Object.keys(readVisits()).length) setFirst(id); else trip.go(id);
  }

  function enterDestination() {
    if (!selected) return;

    setActive(selected);
    setSelected(null);
  }

  const exitGame = useCallback(() => {
    setPlayingActivity(null);
    setStars(readStars());
  }, []);

  const playingStall = active?.id === 'market' ? [...STALLS, ...OLD_GAMES].find((stall) => stall.title === playingActivity?.title) : undefined;

  const playingFarm = active?.id === 'farm' ? FARM_GAMES.find((game) => game.title === playingActivity?.title) : undefined;

  const playingSafari = active?.id === 'safari' ? SAFARI_GAMES.find((game) => game.title === playingActivity?.title) : undefined;

  const playingStory = active?.id === 'story' ? STORY_GAMES.find((game) => game.title === playingActivity?.title) : undefined;

  const playingFun = active?.id === 'fun' ? ALL_GAMES.find((game) => game.title === playingActivity?.title) : undefined;

  return (
    <TripActions value={trip}>
    {!entered && (
      <IslandLoader
        onEnter={() => {
          setStars(readStars());
          setEntered(true);
          countOpening(newHere);
          if (!asking) invite();
        }}
      />
    )}
    <main className={`world${!active ? ' is-home' : playingActivity ? ' is-place is-game' : ' is-place'}`}
      style={active ? ({ '--c': active.color } as CSSProperties) : undefined}
    >
      {!active && (
        <IslandMap
          places={destinations}
          selectedId={selected?.id ?? null}
          homeSignal={homeSignal}
          nextId={destinations.find((d) => d.name === (next && gameAt(next)?.place.name))?.id}
          onSelect={(id) => setSelected(destinations.find((d) => d.id === id) ?? null)}
        />
      )}
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">✦</span>
          SPELLTUNE
        </div>

        <span className="tagline">PLAY. LEARN. DISCOVER.</span>

        {!active && player && (
          <button type="button" className="player-chip" onClick={() => setAsking(true)} disabled={!siblings} aria-label={siblings ? `${player.name} is playing. Change who is playing` : `${player.name} is playing`}>
            <span aria-hidden="true">{player.name[0].toUpperCase()}</span>{player.name}
          </button>
        )}

        {active && (
          <button
            className="back-button"
            onClick={playingActivity ? exitGame : returnToIsland}
          >
            {playingActivity ? <>Back<span className="back-rest"> to activities</span></> : 'Back to island'}
          </button>
        )}
      </header>

      <section className="world-heading">
        <h1>
          {playingActivity
            ? playingActivity.title
            : active
              ? active.name
              : 'Welcome to your world!'}
        </h1>

        {!playingActivity && (
          <p>{active ? active.description : 'Tap a place to visit. Drag to look around.'}</p>
        )}
      </section>

      {!active ? null : active.id === 'cinema' ? <Cinema /> : !playingActivity ? (
        <div className="canvas-container">
          <PlaceScene model={active.model!} />
          <ModelLoading />
        </div>
      ) : (
        <section className="game-stage" key={playingActivity.title}>
          <div className="game-stage-inner">
            {active.id === 'knowledge' ? (
              <SchoolLesson room={ROOMS.find((room) => room.title === playingActivity.title)!.id} onExit={exitGame} />
            ) : playingStall ? (
              <MarketLesson stall={playingStall.id} onExit={exitGame} />
            ) : playingFarm ? (
              <FarmLesson game={playingFarm.id} onExit={exitGame} />
            ) : playingSafari ? (
              <SafariLesson game={playingSafari.id} onExit={exitGame} />
            ) : playingStory ? (
              <StoryLesson game={playingStory.id} book={playingActivity.book} onExit={exitGame} />
            ) : playingFun ? (
              <FunLesson game={playingFun.id} onExit={exitGame} />
            ) : null}
          </div>
        </section>
      )}

      {selected && !active && (
        <section className="destination-panel">
          <div className="destination-icon">{selected.emoji}</div>

          <div className="destination-info">
            <h2>{selected.name}</h2>
            <p>{selected.description}</p>
          </div>

          <button className="explore-button" onClick={enterDestination}>
            Explore
          </button>

          <button
            className="close-button"
            aria-label="Close"
            onClick={() => setSelected(null)}
          >
            ×
          </button>
        </section>
      )}

      {active?.id === 'knowledge' && !playingActivity && (
        <SchoolHall onOpen={(id) => setPlayingActivity(ROOMS.find((room) => room.id === id)!)} />
      )}

      {active?.id === 'market' && !playingActivity && (
        <MarketHall
          onOpen={(title) => setPlayingActivity(active.activities.find((item) => item.title === title)!)}
        />
      )}

      {active?.id === 'farm' && !playingActivity && (
        <FarmHall onOpen={(id) => setPlayingActivity(FARM_GAMES.find((game) => game.id === id)!)} />
      )}

      {active?.id === 'safari' && !playingActivity && (
        <SafariHall onOpen={(id) => setPlayingActivity(SAFARI_GAMES.find((game) => game.id === id)!)} />
      )}

      {active?.id === 'story' && !playingActivity && (
        <StoryHall onOpen={(id, book) => setPlayingActivity({ ...STORY_GAMES.find((game) => game.id === id)!, book })} />
      )}

      {active?.id === 'fun' && !playingActivity && (
        <FunHall onOpen={(id) => setPlayingActivity(ALL_GAMES.find((game) => game.id === id)!)} />
      )}

      {entered && !active && !selected && <TripCard onGo={start} onPassport={() => setPassport('look')} />}

      {!selected && !playingActivity && <footer className="bottom-bar">
        <button
          type="button"
          className="home-button"
          onClick={() => (active ? returnToIsland() : setHomeSignal((n) => n + 1))}
        >
          🌍 My Island
        </button>
        <span>⭐ {stars} {stars === 1 ? 'Star' : 'Stars'}</span>
        <a className="home-button" href="/parents">For parents</a>
      </footer>}
    </main>
    {entered && asking && <WhoPlays onClose={() => { setAsking(false); invite(); }} />}
    {first && <HowOld onPick={() => { setFirst(null); trip.go(first); }} onClose={() => setFirst(null)} />}
    {passport && <Passport fresh={passport === 'new'} onClose={() => setPassport(null)} />}
    </TripActions>
  );
}

useGLTF.preload(ISLAND_URL);
trackIslandDownload();
