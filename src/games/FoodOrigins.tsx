import { useState } from 'react';
import { useGameSettings, DIFFICULTY_LEVELS } from '../settings/gameSettings';
import './FoodOrigins.css';

type Origin = {
  id: string;
  crop: string;
  cropImage: string;
  cropAlt: string;
  foods: { name: string; image: string; fact: string }[];
  journey: string[];
  clue: string;
};

const ORIGINS: Origin[] = [
  {
    id: 'cassava', crop: 'Cassava', cropImage: '/assets/market-square/ingredients/crops-and-staples/yam.png',
    cropAlt: 'Root crop used here as a cassava placeholder illustration',
    foods: [
      { name: 'Garri', image: '/assets/market-square/food/nigerian-dishes/eba.png', fact: 'Cassava is grated, fermented, pressed and roasted to make garri.' },
      { name: 'Eba', image: '/assets/market-square/food/nigerian-dishes/eba.png', fact: 'Garri is stirred into hot water to make eba.' },
      { name: 'Cassava Fufu', image: '/assets/market-square/food/nigerian-dishes/fufu.png', fact: 'Cassava can be processed and prepared into a soft swallow called fufu.' },
    ],
    journey: ['Cassava is harvested.', 'The roots are peeled and processed.', 'The cassava is grated and fermented for garri.', 'Garri can be cooked with hot water to make eba.'],
    clue: 'Which root crop can be processed into garri?',
  },
  {
    id: 'yam', crop: 'Yam', cropImage: '/assets/market-square/ingredients/crops-and-staples/yam.png',
    cropAlt: 'Yam tuber', foods: [
      { name: 'Pounded Yam', image: '/assets/market-square/food/nigerian-dishes/pounded-yam.png', fact: 'Cooked yam is pounded until smooth and stretchy.' },
      { name: 'Amala', image: '/assets/market-square/food/nigerian-dishes/amala.png', fact: 'One common type of amala is made from dried yam flour and hot water.' },
    ],
    journey: ['Yam grows underground.', 'The yam tuber is harvested.', 'Yam can be boiled and pounded.', 'Dried yam can be milled into flour for amala.'],
    clue: 'Which crop can be pounded or dried into flour for amala?',
  },
  {
    id: 'maize', crop: 'Maize', cropImage: '/assets/market-square/ingredients/crops-and-staples/maize-kernels.png',
    cropAlt: 'Maize kernels', foods: [
      { name: 'Pap (Akamu)', image: '/assets/market-square/ingredients/crops-and-staples/maize-meal-sack.png', fact: 'Pap is commonly made from soaked, fermented and sieved maize.' },
      { name: 'Tuwo Masara', image: '/assets/market-square/ingredients/crops-and-staples/maize-meal-sack.png', fact: 'Maize flour is cooked with water to make a firm swallow in parts of northern Nigeria.' },
    ],
    journey: ['Maize grows on a plant.', 'The maize cobs are harvested.', 'Kernels can be dried and milled.', 'Maize can be used to prepare pap or tuwo masara.'],
    clue: 'Which grain is commonly used to make pap?',
  },
  {
    id: 'rice', crop: 'Rice', cropImage: '/assets/market-square/ingredients/crops-and-staples/rice-sack.png',
    cropAlt: 'Rice grains', foods: [
      { name: 'Masa', image: '/assets/market-square/ingredients/crops-and-staples/rice-flour-bowl.png', fact: 'Masa is commonly made from a fermented rice batter and cooked in a special pan.' },
      { name: 'Tuwo Shinkafa', image: '/assets/market-square/ingredients/crops-and-staples/rice-sack.png', fact: 'Rice is cooked until soft and mashed into a smooth swallow.' },
    ],
    journey: ['Rice grows in a field.', 'The grains are harvested and processed.', 'Rice can be soaked, ground or cooked.', 'Rice is used in foods such as masa and tuwo shinkafa.'],
    clue: 'Which grain is used to make tuwo shinkafa?',
  },
];

interface FoodOriginsProps { onExit: () => void; }

export default function FoodOrigins({ onExit }: FoodOriginsProps) {
  const difficulty = useGameSettings((state) => state.difficulty);
  const [selected, setSelected] = useState<string | null>(null);
  const [showJourney, setShowJourney] = useState(false);
  const active = ORIGINS.find((item) => item.id === selected) ?? null;

  return (
    <main className="food-origins">
      <header className="food-origins-top">
        <button onClick={onExit} className="food-origins-back">← Back to Market Square</button>
        <span>🌱 {DIFFICULTY_LEVELS[difficulty].label}</span>
      </header>
      <section className="food-origins-hero">
        <span aria-hidden="true">🌾</span>
        <div>
          <p>GREEN FARM MEETS MARKET SQUARE</p>
          <h1>Where Does Our Food Come From?</h1>
          <div>Discover how crops become some of our favourite Nigerian foods.</div>
        </div>
      </section>
      <p className="food-origins-instruction">Choose a crop to explore the foods it can become.</p>
      <section className="food-origins-crops">
        {ORIGINS.map((origin) => (
          <button key={origin.id} className={selected === origin.id ? 'origin-crop origin-crop-active' : 'origin-crop'} onClick={() => { setSelected(origin.id); setShowJourney(false); }} aria-pressed={selected === origin.id}>
            <img src={origin.cropImage} alt={origin.cropAlt} />
            <strong>{origin.crop}</strong>
            <span>Explore crop →</span>
          </button>
        ))}
      </section>
      {active && (
        <section className="origin-discovery" aria-live="polite">
          <div className="origin-discovery-heading">
            <div><p>FROM THE FARM</p><h2>{active.crop} can become…</h2></div>
            <button onClick={() => setSelected(null)}>Close ×</button>
          </div>
          <div className="origin-foods">
            {active.foods.map((food) => (
              <article className="origin-food" key={food.name}>
                <img src={food.image} alt={food.name} />
                <h3>{food.name}</h3>
                {difficulty !== 'beginner' && <p>{food.fact}</p>}
              </article>
            ))}
          </div>
          {difficulty === 'challenge' && (
            <div className="origin-journey">
              <button onClick={() => setShowJourney((value) => !value)} aria-expanded={showJourney}>
                {showJourney ? 'Hide the food journey' : 'Show the food journey'} {showJourney ? '↑' : '↓'}
              </button>
              {showJourney && <ol>{active.journey.map((step) => <li key={step}>{step}</li>)}</ol>}
            </div>
          )}
          <p className="origin-clue">💡 {active.clue}</p>
        </section>
      )}
      <footer>🌻 Crops grow on farms. People turn them into foods we enjoy!</footer>
    </main>
  );
}
