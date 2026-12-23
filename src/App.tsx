
import { Suspense, lazy, useCallback, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Bounds, OrbitControls, useGLTF, Html } from '@react-three/drei';
import { ISLAND_URL, trackIslandDownload } from './components/islandDownload';
import IslandLoader from './components/IslandLoader';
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
import './App.css';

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
  position: [number, number, number];
  color: string;
  emoji: string;
  activities: Activity[];
};

const destinations: Destination[] = [
  {
    id: 'knowledge',
    name: 'Knowledge Village',
    description: 'Discover letters, words, reading and numbers.',
    model: '/models/spelltune_KnowledgeVillage.glb',
    position: [0, 1.5, -6.1],
    color: '#477DEB',
    emoji: '📚',
    activities: [
      {
        title: 'Alphabet Adventure',
        description: 'Discover letters from A to Z.',
        emoji: '🔤',
      },
      {
        title: 'Letter Sound Hunt',
        description: 'Learn the sounds letters make.',
        emoji: '🔊',
      },
      {
        title: 'Word Builder',
        description: 'Put letters together to make words.',
        emoji: '🧩',
      },
    ],
  },
  {
    id: 'market',
    name: 'Market Square',
    description:
      'Discover Nigerian meals, soups, swallows, ingredients, fish and meat.',
    model: '/models/spelltune_MarketSquare.glb',
    position: [5.28, 1.5, -3.05],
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
    position: [5.28, 1.5, 3.05],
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
    position: [0, 1.5, 6.1],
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
    position: [-5.28, 1.5, 3.05],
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
    position: [-5.28, 1.5, -3.05],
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

function Island() {
  const { scene } = useGLTF(ISLAND_URL);

  return (
    <Bounds fit clip observe margin={1.25}>
      <primitive object={scene} />
    </Bounds>
  );
}

function DestinationModel({ model }: { model: string }) {
  const { scene } = useGLTF(model);

  return (
    <Bounds fit clip observe margin={1.3}>
      <primitive object={scene} />
    </Bounds>
  );
}

function DestinationHotspot({
  destination,
  selected,
  onSelect,
}: {
  destination: Destination;
  selected: boolean;
  onSelect: (destination: Destination) => void;
}) {
  const [x, y, z] = destination.position;

  return (
    <group position={[x, y, z]}>
      <mesh
        onClick={(event) => {
          event.stopPropagation();
          onSelect(destination);
        }}
      >
        <cylinderGeometry args={[1.65, 1.65, 0.3, 32]} />
        <meshBasicMaterial
          color={destination.color}
          transparent
          opacity={selected ? 0.32 : 0.12}
          depthWrite={false}
        />
      </mesh>

      <Html
        position={[0, 1.3, 0]}
        center
        distanceFactor={16}
        style={{ pointerEvents: 'none' }}
      >
        <div className="destination-label">
          {destination.emoji} {destination.name}
        </div>
      </Html>
    </group>
  );
}

function Loading() {
  return (
    <Html center>
      <div className="loading">Loading SPELLTUNE world...</div>
    </Html>
  );
}

export default function App() {
  const [selected, setSelected] = useState<Destination | null>(null);
  const [active, setActive] = useState<Destination | null>(null);
  const [selectedActivity, setSelectedActivity] =
    useState<Activity | null>(null);
  const [playingActivity, setPlayingActivity] =
    useState<Activity | null>(null);
  const [entered, setEntered] = useState(false);
  const [stars, setStars] = useState(readStars);

  function returnToIsland() {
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
    <main className="world">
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
            {playingActivity ? '← Back to Activities' : '← Back to Island'}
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

        <p>
          {playingActivity
            ? 'Have fun learning. You can return to your activities whenever you like.'
            : active
              ? active.description
              : 'Choose a destination and start exploring.'}
        </p>
      </section>

      {!playingActivity ? (
        <div className="canvas-container">
          <Canvas
            camera={{ position: [18, 16, 18], fov: 45 }}
            dpr={[1, 1.5]}
            gl={{ antialias: true }}
          >
            <color attach="background" args={['#dff3ff']} />
            <ambientLight intensity={1.5} />
            <directionalLight position={[12, 20, 10]} intensity={2} />

            <Suspense fallback={<Loading />}>
              {active ? (
                <DestinationModel model={active.model} />
              ) : (
                <>
                  <Island />

                  {destinations.map((destination) => (
                    <DestinationHotspot
                      key={destination.id}
                      destination={destination}
                      selected={selected?.id === destination.id}
                      onSelect={setSelected}
                    />
                  ))}
                </>
              )}
            </Suspense>

            <OrbitControls
              makeDefault
              enableRotate
              enablePan
              enableZoom
              minDistance={8}
              maxDistance={70}
              minPolarAngle={0.25}
              maxPolarAngle={Math.PI / 2.05}
              rotateSpeed={0.7}
              zoomSpeed={0.8}
              panSpeed={0.7}
              enableDamping
              dampingFactor={0.08}
            />
          </Canvas>
        </div>
      ) : (
        <section className="game-stage">
          <div className="game-stage-inner">
            {playingActivity.title === 'The Big Nigerian Food Test' ? (
              <FoodTest onExit={exitGame} />
            ) : playingActivity.title === 'Soup and Swallow Match' ? (
              <SoupSwallowMatch onExit={exitGame} />
            ) : playingActivity.title === 'Nigerian Snacks & Bakery' ? (
              <NigerianSnacksBakery onExit={exitGame} />
            ) : playingActivity.title === 'African Traditional Clothes' ? (
              <AfricanTraditionalClothes onExit={exitGame} />
            ) : playingActivity.title === 'Nigerian Food Explorer' ? (
              <NigerianFoodExplorer onExit={exitGame} />
            ) : playingActivity.title === 'Food Origins' ? (
              <FoodOrigins onExit={exitGame} />
            ) : playingActivity.title === 'Fish and Meat Discovery' ? (
              <FishMeatDiscovery onExit={exitGame} />
            ) : playingActivity.title === 'Breakfast Explorer' ? (
              <BreakfastExplorer onExit={exitGame} />
            ) : playingActivity.title === 'Little Chef' ? (
              <LittleChef onExit={exitGame} />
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
                <PhaserGame onExit={exitGame} />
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
            Explore Destination →
          </button>

          <button
            className="close-button"
            onClick={() => setSelected(null)}
          >
            ×
          </button>
        </section>
      )}

      {active && !playingActivity && (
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
                <small>PLAY NOW · Explore clothing →</small>
              </span>
              <span className="market-clothes-feature-arrow">→</span>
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
                  className={`activity-card ${
                    active.id === 'market' ? 'market-activity-card' : ''
                  } ${
                    playable ? 'market-activity-ready' : ''
                  } ${
                    selectedActivity?.title === activity.title
                      ? 'activity-selected'
                      : ''
                  }`}
                  key={activity.title}
                  onClick={() => setSelectedActivity(activity)}
                >
                  <span className="activity-card-top">
                    <span className="activity-emoji">{activity.emoji}</span>
                    <span className="activity-status">
                      {activity.comingSoon ? 'COMING SOON' : playable ? 'PLAY NOW' : 'COMING UP'}
                    </span>
                  </span>

                  <strong>{activity.title}</strong>

                  <span className="activity-description">{activity.description}</span>

                  <small>
                    {activity.comingSoon
                      ? '🚧 Planned adventure'
                      : playable
                        ? '🎮 Select to start →'
                        : '✨ Explore the idea →'}
                  </small>
                </button>
              );
            })}
          </div>

          {selectedActivity && (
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
                      ? 'Start Food Test →'
                      : selectedActivity.title === 'Soup and Swallow Match'
                        ? 'Start Matching Game →'
                        : selectedActivity.title === 'Nigerian Snacks & Bakery'
                          ? 'Visit the Bakery →'
                          : selectedActivity.title === 'African Traditional Clothes'
                            ? 'Explore Clothing →'
                            : selectedActivity.title === 'Nigerian Food Explorer'
                              ? 'Explore Nigerian Food →'
                              : selectedActivity.title === 'Food Origins'
                              ? 'Discover Food Origins →'
                              : selectedActivity.title === 'Fish and Meat Discovery'
                                ? 'Discover Fish & Meat →'
                                : selectedActivity.title === 'Breakfast Explorer'
                                  ? 'Explore Breakfast →'
                                  : selectedActivity.title === 'Little Chef'
                                    ? 'Start Cooking →'
                                    : selectedActivity.title === 'Animal Match'
                                      ? 'Start Animal Match →'
                                      : selectedActivity.title === 'Nature Explorer'
                                        ? 'Explore Nature →'
                                        : selectedActivity.title === 'Fruit Counting Challenge'
                                          ? 'Start Counting →'
                                          : selectedActivity.title === 'Fruit Colour Detective'
                                            ? 'Find Fruit Colours →'
                                            : selectedActivity.title === 'Where Do Fruits Grow?'
                                              ? 'Explore Fruit Plants →'
                                              : selectedActivity.title === 'Plant a Seed'
                                                ? 'Start Planting →'
                                                : selectedActivity.title === 'Harvest Vegetables'
                                                  ? 'Start Harvesting →'
                                                  : 'Play Adventure →'}
                  </button>
                ) : selectedActivity.comingSoon ? (
                  <small>
                    This adventure is planned for a future update.
                  </small>
                ) : (
                  <small>
                    This activity is planned. Its playable game will be added
                    in a future development step.
                  </small>
                )}
              </div>

              <button
                className="close-button"
                onClick={() => setSelectedActivity(null)}
              >
                ×
              </button>
            </div>
          )}
        </section>
      )}

      <footer className="bottom-bar">
        <span>🌍 My Island</span>
        <span>⭐ {stars} {stars === 1 ? 'Star' : 'Stars'}</span>
        <span>📚 My Learning</span>
      </footer>
    </main>
    </>
  );
}

useGLTF.preload(ISLAND_URL);
trackIslandDownload();
