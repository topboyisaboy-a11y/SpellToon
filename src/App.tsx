
import { Suspense, lazy, useCallback, useState } from 'react';
import type { CSSProperties } from 'react';
import { useGLTF, useProgress } from '@react-three/drei';
import { ISLAND_URL, trackIslandDownload } from './components/islandDownload';
import IslandLoader from './components/IslandLoader';
import IslandMap from './components/IslandMap';
import PlaceScene from './components/PlaceScene';
import { readStars } from './components/stars';

// Phaser is large and only needed for one activity, so it downloads on demand
const PhaserGame = lazy(() => import('./engine/ehaan/PhaserGame'));
import FoodTest from './games/FoodTest';
import SoupSwallowMatch from './games/SoupSwallowMatch';
import NigerianSnacksBakery from './games/NigerianSnacksBakery';
import AfricanTraditionalClothes from './games/AfricanTraditionalClothes';
import NigerianFoodExplorer from './games/NigerianFoodExplorer';
import FoodOrigins from './games/FoodOrigins';
import FishMeatDiscovery from './games/FishMeatDiscovery';
import BreakfastExplorer from './games/BreakfastExplorer';
import LittleChef from './games/LittleChef';
import AnimalMatch from './games/AnimalMatch';
import NatureExplorer from './games/NatureExplorer';
import FruitCountingChallenge from './games/FruitCountingChallenge';
import FruitColourDetective from './games/FruitColourDetective';
import WhereDoFruitsGrow from './games/WhereDoFruitsGrow';
import PlantASeed from './games/PlantASeed';
import HarvestVegetables from './games/HarvestVegetables';
import { SchoolHall, SchoolLesson } from './school/School';
import { ROOMS } from './school/content';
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
    description:
      'Discover Nigerian meals, soups, swallows, ingredients, fish and meat.',
    model: '/models/spelltune_MarketSquare.glb',
    color: '#F47745',
    emoji: '🛍️',
    activities: [
      {
        title: 'African Traditional Clothes',
        description: 'Explore Yoruba, Igbo and Hausa clothing, fabrics and accessories.',
        emoji: '🧵',
      },
      {
        title: 'Nigerian Food Explorer',
        description: 'Recognise popular Nigerian foods, soups and swallows.',
        emoji: '🍲',
      },
      {
        title: 'Breakfast Explorer',
        description:
          'Discover Yoruba, Igbo and Hausa breakfast traditions.',
        emoji: '🍳',
      },
      {
        title: 'Soup and Swallow Match',
        description:
          'Explore Nigerian soups, discover their ingredients, identify swallows and match common food combinations.',
        emoji: '🥣',
      },
      {
        title: 'Food Origins',
        description:
          'Discover the crops used to make pap, garri, tuwo and other foods.',
        emoji: '🌽',
      },
      {
        title: 'Fish and Meat Discovery',
        description:
          'Identify different fish, meats and other animal-based foods.',
        emoji: '🐟',
      },
      {
        title: 'The Big Nigerian Food Test',
        description:
          'Test everything you have learned about Nigerian foods, soups, swallows and ingredients.',
        emoji: '📝',
      },
      {
        title: 'Little Chef',
        description:
          'Collect ingredients and prepare Nigerian meals in a fun cooking adventure.',
        emoji: '👩‍🍳',
        
      },
      {
        title: 'Nigerian Snacks & Bakery',
        description: 'Discover puff-puff, chin chin, meat pie and more Nigerian treats.',
        emoji: '🥟',
      },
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
    description: 'Discover fruits, crops, plants and farming.',
    model: '/models/spelltune_GreenFarm.glb',
    color: '#16A56B',
    emoji: '🌱',
    activities: [
      {
        title: 'African Fruits Adventure',
        description:
          'Identify African fruits, explore their colours and discover what is inside them.',
        emoji: '🥭',
      },
      {
        title: 'Fruit Counting Challenge',
        description: 'Count and group different fruits.',
        emoji: '🍉',
      },
      {
        title: 'Fruit Colour Detective',
        description: 'Match fruits with their colours and appearances.',
        emoji: '🍊',
      },
      {
        title: 'Where Do Fruits Grow?',
        description: 'Discover how fruits grow on trees, vines and plants.',
        emoji: '🌳',
      },
      {
        title: 'Plant a Seed',
        description: 'Learn how seeds grow into plants.',
        emoji: '🌱',
      },
      {
        title: 'Harvest Vegetables',
        description: 'Discover vegetables grown on farms.',
        emoji: '🥕',
      },
      {
        title: 'From Farm to Food',
        description:
          'Connect crops such as cassava, maize and yam to the foods made from them.',
        emoji: '🌾',
      },
    ],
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
    const isFruitAdventure =
      active?.id === 'farm' &&
      activity.title === 'African Fruits Adventure';

    const isFoodTest =
      active?.id === 'market' &&
      activity.title === 'The Big Nigerian Food Test';

    const isSoupMatch =
      active?.id === 'market' &&
      activity.title === 'Soup and Swallow Match';
    const isSnacks =
      active?.id === 'market' &&
      activity.title === 'Nigerian Snacks & Bakery';
    const isClothes =
      active?.id === 'market' &&
      activity.title === 'African Traditional Clothes';
    const isFoodExplorer =
      active?.id === 'market' &&
      activity.title === 'Nigerian Food Explorer';
    const isFoodOrigins = active?.id === 'market' && activity.title === 'Food Origins';
    const isFishMeat = active?.id === 'market' && activity.title === 'Fish and Meat Discovery';
    const isBreakfast = active?.id === 'market' && activity.title === 'Breakfast Explorer';
    const isLittleChef = active?.id === 'market' && activity.title === 'Little Chef';
    const isAnimalMatch = active?.id === 'safari' && activity.title === 'Animal Match';
    const isNatureExplorer = active?.id === 'safari' && activity.title === 'Nature Explorer';
    const isFruitCounting = active?.id === 'farm' && activity.title === 'Fruit Counting Challenge';
    const isFruitColour = active?.id === 'farm' && activity.title === 'Fruit Colour Detective';
    const isFruitGrowth = active?.id === 'farm' && activity.title === 'Where Do Fruits Grow?';
    const isPlantASeed = active?.id === 'farm' && activity.title === 'Plant a Seed';
    const isHarvestVegetables = active?.id === 'farm' && activity.title === 'Harvest Vegetables';

    if (isFruitAdventure || isFoodTest || isSoupMatch || isSnacks || isClothes || isFoodExplorer || isFoodOrigins || isFishMeat || isBreakfast || isLittleChef || isAnimalMatch || isNatureExplorer || isFruitCounting || isFruitColour || isFruitGrowth || isPlantASeed || isHarvestVegetables) {
      setPlayingActivity(activity);
    }
  }

  const exitGame = useCallback(() => {
    setPlayingActivity(null);
    setSelectedActivity(null);
    setStars(readStars());
  }, []);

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
            ) : playingActivity.title === 'The Big Nigerian Food Test' ? (
              <FoodTest onExit={exitGame} />
            ) : playingActivity.title === 'Soup and Swallow Match' ? (
              <SoupSwallowMatch onExit={exitGame} />
            ) : playingActivity.title === 'Nigerian Snacks & Bakery' ? (
              <NigerianSnacksBakery onExit={exitGame} />
            ) : playingActivity.title === 'African Traditional Clothes' ? (
              <AfricanTraditionalClothes onExit={exitGame} />
            ) : playingActivity.title === 'Nigerian Food Explorer' ? (
              <NigerianFoodExplorer />
            ) : playingActivity.title === 'Food Origins' ? (
              <FoodOrigins />
            ) : playingActivity.title === 'Fish and Meat Discovery' ? (
              <FishMeatDiscovery />
            ) : playingActivity.title === 'Breakfast Explorer' ? (
              <BreakfastExplorer onExit={exitGame} />
            ) : playingActivity.title === 'Little Chef' ? (
              <LittleChef />
            ) : playingActivity.title === 'Animal Match' ? (
              <AnimalMatch onExit={exitGame} />
            ) : playingActivity.title === 'Nature Explorer' ? (
              <NatureExplorer onExit={exitGame} />
            ) : playingActivity.title === 'Fruit Colour Detective' ? (
              <FruitColourDetective onExit={exitGame} />
            ) : playingActivity.title === 'Fruit Counting Challenge' ? (
              <FruitCountingChallenge onExit={exitGame} />
            ) : playingActivity.title === 'Where Do Fruits Grow?' ? (
              <WhereDoFruitsGrow onExit={exitGame} />
            ) : playingActivity.title === 'Plant a Seed' ? (
              <PlantASeed onExit={exitGame} />
            ) : playingActivity.title === 'Harvest Vegetables' ? (
              <HarvestVegetables onExit={exitGame} />
            ) : (
              <Suspense fallback={null}>
                <PhaserGame />
              </Suspense>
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

      {active && active.id !== 'knowledge' && !playingActivity && (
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

          {active.id === 'market' && (
            <button
              type="button"
              aria-pressed={selectedActivity?.title === 'African Traditional Clothes'}
              className={`market-clothes-feature ${selectedActivity?.title === 'African Traditional Clothes' ? 'activity-selected' : ''}`}
              onClick={() =>
                setSelectedActivity(
                  active.activities.find((item) => item.title === 'African Traditional Clothes') ?? null
                )
              }
            >
              <span className="market-clothes-feature-icon">🧵</span>
              <span className="market-clothes-feature-copy">
                <strong>African Traditional Clothes</strong>
                <span>Explore Yoruba, Igbo and Hausa outfits, fabrics and accessories.</span>
                </span>
              <span className="activity-status">Play</span>
            </button>
          )}

          <div className="activity-grid">
            {active.activities.filter((activity) => !(active.id === 'market' && activity.title === 'African Traditional Clothes')).map((activity) => {
              const playable =
                (active.id === 'farm' &&
                  (activity.title === 'African Fruits Adventure' || activity.title === 'Fruit Counting Challenge' || activity.title === 'Fruit Colour Detective' || activity.title === 'Where Do Fruits Grow?' || activity.title === 'Plant a Seed' || activity.title === 'Harvest Vegetables')) ||
                (active.id === 'safari' && (activity.title === 'Animal Match' || activity.title === 'Nature Explorer')) ||
                (active.id === 'market' &&
                  (activity.title === 'The Big Nigerian Food Test' ||
                    activity.title === 'Soup and Swallow Match' ||
                    activity.title === 'Nigerian Snacks & Bakery' ||
                    activity.title === 'African Traditional Clothes' ||
                    activity.title === 'Nigerian Food Explorer' ||
                    activity.title === 'Food Origins' ||
                    activity.title === 'Fish and Meat Discovery' ||
                    activity.title === 'Breakfast Explorer' ||
                    activity.title === 'Little Chef'));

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

            {(active.id === 'farm' &&
              (selectedActivity.title === 'African Fruits Adventure' || selectedActivity.title === 'Fruit Counting Challenge' || selectedActivity.title === 'Fruit Colour Detective' || selectedActivity.title === 'Where Do Fruits Grow?' || selectedActivity.title === 'Plant a Seed' || selectedActivity.title === 'Harvest Vegetables')) ||
            (active.id === 'safari' && (selectedActivity.title === 'Animal Match' || selectedActivity.title === 'Nature Explorer')) ||
            (active.id === 'market' &&
              (selectedActivity.title === 'The Big Nigerian Food Test' ||
                selectedActivity.title === 'Soup and Swallow Match' ||
                selectedActivity.title === 'Nigerian Snacks & Bakery' ||
                selectedActivity.title === 'African Traditional Clothes' ||
                selectedActivity.title === 'Nigerian Food Explorer' ||
                selectedActivity.title === 'Food Origins' ||
                selectedActivity.title === 'Fish and Meat Discovery' ||
                selectedActivity.title === 'Breakfast Explorer' ||
                selectedActivity.title === 'Little Chef')) ? (
              <button
                className="explore-button"
                onClick={() => startActivity(selectedActivity)}
              >
                {selectedActivity.title === 'The Big Nigerian Food Test'
                  ? 'Start Food Test'
                  : selectedActivity.title === 'Soup and Swallow Match'
                    ? 'Start Matching Game'
                    : selectedActivity.title === 'Nigerian Snacks & Bakery'
                      ? 'Visit the Bakery'
                      : selectedActivity.title === 'African Traditional Clothes'
                        ? 'Explore Clothing'
                        : selectedActivity.title === 'Nigerian Food Explorer'
                          ? 'Explore Nigerian Food'
                          : selectedActivity.title === 'Food Origins'
                          ? 'Discover Food Origins'
                          : selectedActivity.title === 'Fish and Meat Discovery'
                            ? 'Discover Fish & Meat'
                            : selectedActivity.title === 'Breakfast Explorer'
                              ? 'Explore Breakfast'
                              : selectedActivity.title === 'Little Chef'
                                ? 'Start Cooking'
                                : selectedActivity.title === 'Animal Match'
                                  ? 'Start Animal Match'
                                  : selectedActivity.title === 'Nature Explorer'
                                    ? 'Explore Nature'
                                    : selectedActivity.title === 'Fruit Counting Challenge'
                                      ? 'Start Counting'
                                      : selectedActivity.title === 'Fruit Colour Detective'
                                        ? 'Find Fruit Colours'
                                        : selectedActivity.title === 'Where Do Fruits Grow?'
                                          ? 'Explore Fruit Plants'
                                          : selectedActivity.title === 'Plant a Seed'
                                            ? 'Start Planting'
                                            : selectedActivity.title === 'Harvest Vegetables'
                                              ? 'Start Harvesting'
                                              : 'Play Adventure'}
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
