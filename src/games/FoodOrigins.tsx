import { useState } from 'react';
import { useGameSettings } from '../settings/gameSettings';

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

export default function FoodOrigins() {
  const difficulty = useGameSettings((state) => state.difficulty);
  const [selected, setSelected] = useState<string | null>(null);
  const [showJourney, setShowJourney] = useState(false);
  const active = ORIGINS.find((item) => item.id === selected) ?? null;

  return (
    <div className="explorer">
      <p className="game-intro">Crops grow on farms, and people turn them into food. Tap a crop to see what it can become.</p>

      <section className="game-tiles" aria-label="Crops">
        {ORIGINS.map((origin) => (
          <button type="button" key={origin.id} className="game-tile" aria-pressed={selected === origin.id} onClick={() => { setSelected(origin.id); setShowJourney(false); }}>
            <img src={origin.cropImage} alt={origin.cropAlt} />
            <strong>{origin.crop}</strong>
          </button>
        ))}
      </section>

      {active && (
        <section className="game-detail" aria-live="polite">
          <div>
            <h2>{active.crop} can become…</h2>
            <div className="game-foods">
              {active.foods.map((food) => (
                <figure key={food.name}>
                  <img src={food.image} alt="" />
                  <figcaption>
                    <strong>{food.name}</strong>
                    {difficulty !== 'beginner' && <p>{food.fact}</p>}
                  </figcaption>
                </figure>
              ))}
            </div>
            {difficulty === 'challenge' && (
              <>
                <button type="button" className="game-button is-quiet" onClick={() => setShowJourney((value) => !value)} aria-expanded={showJourney}>
                  {showJourney ? 'Hide the food journey' : 'Show the food journey'}
                </button>
                {showJourney && <ol>{active.journey.map((step) => <li key={step}>{step}</li>)}</ol>}
              </>
            )}
            <p>💡 {active.clue}</p>
          </div>
          <button type="button" className="close-button" aria-label="Close" onClick={() => setSelected(null)}>×</button>
        </section>
      )}
    </div>
  );
}
