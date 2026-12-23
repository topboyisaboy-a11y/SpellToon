
import { useCallback, useState } from 'react';
import type { CSSProperties } from 'react';
import { useGLTF, useProgress } from '@react-three/drei';
import { ISLAND_URL, trackIslandDownload } from './components/islandDownload';
import IslandLoader from './components/IslandLoader';
import IslandMap from './components/IslandMap';
import PlaceScene from './components/PlaceScene';
import { readStars } from './components/stars';

import AnimalMatch from './games/AnimalMatch';
import NatureExplorer from './games/NatureExplorer';
import { SchoolHall, SchoolLesson } from './school/School';
import { ROOMS } from './school/content';
import { MarketHall, MarketLesson } from './market/Market';
import { STALLS } from './market/content';
import { OLD_GAMES } from './market/old';
import { FarmHall, FarmLesson } from './farm/Farm';
import { FARM_GAMES } from './farm/content';
import './App.css';
import './PlacePage.css';
import './games/games.css';

type Activity = {
  title: string;
  description: string;
  emoji: string;
  comingSoon?: boolean;
};

type Destination = {
  id: string;
  name: string;
  description: string;
  model: string;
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
    description: 'Explore animals, nature and science.',
    model: '/models/spelltune_SafariLand.glb',
    color: '#FFB52E',
    emoji: '🦒',
    activities: [
      {
        title: 'Animal Sounds',
        description: 'Discover the sounds animals make.',
        emoji: '🦁',
      },
      {
        title: 'Animal Match',
        description: 'Match animals to their pictures.',
        emoji: '🐘',
      },
      {
        title: 'Nature Explorer',
        description: 'Discover habitats and the natural world.',
        emoji: '🌳',
      },
    ],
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
    description: 'Enjoy stories, reading and imagination.',
    model: '/models/spelltune_Storyland.glb',
    color: '#9675D8',
    emoji: '📖',
    activities: [
      {
        title: 'Story Time',
        description: 'Listen to exciting stories.',
        emoji: '📚',
      },
      {
        title: 'Picture Match',
        description: 'Connect pictures with words.',
        emoji: '🖼️',
      },
      {
        title: 'What Happens Next?',
        description: 'Discover how stories unfold.',
        emoji: '✨',
      },
    ],
  },
  {
    id: 'fun',
    name: 'Fun Park',
    description: 'Play puzzles, music and exciting challenges.',
    model: '/models/spelltune_FunPark.glb',
    color: '#E95C5C',
    emoji: '🎡',
    activities: [
      {
        title: 'Memory Cards',
        description: 'Exercise your memory.',
        emoji: '🃏',
      },
      {
        title: 'Shape Puzzles',
        description: 'Explore shapes and patterns.',
        emoji: '🔷',
      },
      {
        title: 'Rhythm Beats',
        description: 'Discover music and rhythm.',
        emoji: '🥁',
      },
    ],
  },
];

/** Places without their own hall still list their games as cards; these ones are ready. */
const isPlayable = ({ title }: Activity) => title === 'Animal Match' || title === 'Nature Explorer';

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
  const [selectedActivity, setSelectedActivity] =
    useState<Activity | null>(null);
  const [playingActivity, setPlayingActivity] =
    useState<Activity | null>(null);
  const [entered, setEntered] = useState(false);
  const [homeSignal, setHomeSignal] = useState(0);
  const [stars, setStars] = useState(readStars);

  function returnToIsland() {
    setStars(readStars());
    setPlayingActivity(null);
    setActive(null);
    setSelected(null);
    setSelectedActivity(null);
  }

  function enterDestination() {
    if (!selected) return;

    setActive(selected);
    setSelected(null);
    setSelectedActivity(null);
  }

  function startActivity(activity: Activity) {
    if (isPlayable(activity)) setPlayingActivity(activity);
  }

  const exitGame = useCallback(() => {
    setPlayingActivity(null);
    setSelectedActivity(null);
    setStars(readStars());
  }, []);

  const playingStall = active?.id === 'market' ? [...STALLS, ...OLD_GAMES].find((stall) => stall.title === playingActivity?.title) : undefined;

  const playingFarm = active?.id === 'farm' ? FARM_GAMES.find((game) => game.title === playingActivity?.title) : undefined;

  return (
    <>
    {!entered && (
      <IslandLoader
        onEnter={() => {
          setStars(readStars());
          setEntered(true);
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
          onSelect={(id) => setSelected(destinations.find((d) => d.id === id) ?? null)}
        />
      )}
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">✦</span>
          SPELLTUNE
        </div>

        <span className="tagline">PLAY. LEARN. DISCOVER.</span>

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

      {!active ? null : !playingActivity ? (
        <div className="canvas-container">
          <PlaceScene model={active.model} />
          <ModelLoading />
        </div>
      ) : (
        <section className="game-stage">
          <div className="game-stage-inner">
            {active.id === 'knowledge' ? (
              <SchoolLesson room={ROOMS.find((room) => room.title === playingActivity.title)!.id} onExit={exitGame} />
            ) : playingStall ? (
              <MarketLesson stall={playingStall.id} onExit={exitGame} />
            ) : playingFarm ? (
              <FarmLesson game={playingFarm.id} onExit={exitGame} />
            ) : playingActivity.title === 'Animal Match' ? (
              <AnimalMatch onExit={exitGame} />
            ) : (
              <NatureExplorer onExit={exitGame} />
            )}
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

      {active && !['knowledge', 'market', 'farm'].includes(active.id) && !playingActivity && (
        <section className="activity-section">
          <div className="activity-heading">
            <div>
              <h2>Choose an adventure!</h2>
              <p>
                Pick an activity to discover and practise something new.
              </p>
            </div>

            <span className="activity-count">
              {active.activities.length} activities
            </span>
          </div>

          <div className="activity-grid">
            {active.activities.map((activity) => {
              const playable = isPlayable(activity);

              return (
                <button
                  type="button"
                  className={`activity-card${playable ? ' is-playable' : ''}${
                    selectedActivity?.title === activity.title ? ' activity-selected' : ''
                  }`}
                  aria-pressed={selectedActivity?.title === activity.title}
                  key={activity.title}
                  onClick={() => setSelectedActivity(activity)}
                >
                  <span className="activity-card-top">
                    <span className="activity-emoji">{activity.emoji}</span>
                    <span className="activity-status">{playable ? 'Play' : 'Coming soon'}</span>
                  </span>

                  <strong>{activity.title}</strong>

                  <span className="activity-description">{activity.description}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {active && !playingActivity && selectedActivity && (
        <div className="activity-detail">
          <div>
            <strong>
              {selectedActivity.emoji} {selectedActivity.title}
            </strong>

            <p>{selectedActivity.description}</p>

            {isPlayable(selectedActivity) ? (
              <button
                className="explore-button"
                onClick={() => startActivity(selectedActivity)}
              >
                {selectedActivity.title === 'Animal Match' ? 'Start Animal Match' : 'Explore Nature'}
              </button>
            ) : (
              <small>We're still building this one. Come back soon!</small>
            )}
          </div>

          <button
            className="close-button"
            aria-label="Close"
            onClick={() => setSelectedActivity(null)}
          >
            ×
          </button>
        </div>
      )}

      {!selected && !playingActivity && <footer className="bottom-bar">
        <button
          type="button"
          className="home-button"
          onClick={() => (active ? returnToIsland() : setHomeSignal((n) => n + 1))}
        >
          🌍 My Island
        </button>
        <span>⭐ {stars} {stars === 1 ? 'Star' : 'Stars'}</span>
        <span>📚 My Learning</span>
      </footer>}
    </main>
    </>
  );
}

useGLTF.preload(ISLAND_URL);
trackIslandDownload();
