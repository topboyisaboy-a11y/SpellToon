import { useMemo, useState } from 'react';
import { useGameSettings } from '../settings/gameSettings';

type FoodCategory = 'all' | 'soups' | 'swallows';
type FoodItem = {
  id: string; name: string; category: Exclude<FoodCategory, 'all'>;
  image: string; alt: string; shortFact: string; madeWith: string;
  extraFact: string; enjoyedWith: string;
};

const FOODS: FoodItem[] = [
  { id: 'egusi', name: 'Egusi Soup', category: 'soups', image: '/assets/market-square/food/nigerian-food/egusi-soup.png', alt: 'A serving of Nigerian egusi soup', shortFact: 'Egusi soup is made with ground melon seeds.', madeWith: 'Ground egusi seeds, pepper, vegetables and other ingredients.', extraFact: 'Recipes differ from home to home and from region to region.', enjoyedWith: 'Eba, pounded yam, fufu and other swallows.' },
  { id: 'efo-riro', name: 'Efo Riro', category: 'soups', image: '/assets/market-square/food/nigerian-food/efo-riro.png', alt: 'A serving of leafy Nigerian Efo Riro', shortFact: 'Efo Riro is a rich leafy vegetable soup associated with Yoruba cooking.', madeWith: 'Leafy vegetables, pepper, tomatoes, onions and other ingredients.', extraFact: 'The vegetables and exact recipe can vary between families.', enjoyedWith: 'Amala, eba, pounded yam and other swallows.' },
  { id: 'okra', name: 'Okra Soup', category: 'soups', image: '/assets/market-square/food/nigerian-food/okra-soup.png', alt: 'A bowl of Nigerian okra soup', shortFact: 'Okra gives this soup its name and its special texture.', madeWith: 'Fresh okra, pepper and ingredients chosen for the recipe.', extraFact: 'Okra is used in many different soup traditions across Nigeria.', enjoyedWith: 'Eba, fufu, pounded yam and other swallows.' },
  { id: 'oha', name: 'Oha Soup', category: 'soups', image: '/assets/market-square/food/nigerian-food/oha-soup.png', alt: 'A serving of traditional Oha soup', shortFact: 'Oha soup is associated with southeastern Nigeria.', madeWith: 'Oha leaves, cocoyam thickener in many recipes, and other ingredients.', extraFact: 'Oha leaves are added to give the soup its distinctive flavour.', enjoyedWith: 'Fufu, pounded yam and other swallows.' },
  { id: 'amala', name: 'Amala', category: 'swallows', image: '/assets/market-square/food/nigerian-food/amala.png', alt: 'A portion of Nigerian amala', shortFact: 'Amala is a soft swallow commonly made from yam flour.', madeWith: 'Yam flour and hot water for the common yam-flour version.', extraFact: 'Other versions can be made with cassava or plantain flour.', enjoyedWith: 'Ewedu, gbegiri, Efo Riro and other soups.' },
  { id: 'eba', name: 'Eba', category: 'swallows', image: '/assets/market-square/food/nigerian-food/eba.png', alt: 'A portion of Nigerian eba', shortFact: 'Eba is made by mixing garri with hot water.', madeWith: 'Garri, which is produced from processed cassava.', extraFact: 'Eba can be prepared soft or firm, depending on preference.', enjoyedWith: 'Egusi, okra, ogbono and many other soups.' },
  { id: 'fufu', name: 'Fufu', category: 'swallows', image: '/assets/market-square/food/nigerian-food/fufu.png', alt: 'A portion of Nigerian cassava fufu', shortFact: 'Cassava fufu is made from processed cassava.', madeWith: 'Cassava, prepared using methods that can include fermentation.', extraFact: 'The name fufu can refer to different foods and methods in different places.', enjoyedWith: 'Oha soup, egusi, okra and other soups.' },
  { id: 'pounded-yam', name: 'Pounded Yam', category: 'swallows', image: '/assets/market-square/food/nigerian-food/pounded-yam.png', alt: 'A serving of smooth pounded yam', shortFact: 'Pounded yam is made by pounding cooked yam until smooth.', madeWith: 'Yam and water as needed during preparation.', extraFact: 'It is enjoyed in many Nigerian homes and at celebrations.', enjoyedWith: 'Egusi, vegetable, ogbono and other soups.' },
];
const FILTERS: { id: FoodCategory; label: string; emoji: string }[] = [
  { id: 'all', label: 'All foods', emoji: '🍽️' }, { id: 'soups', label: 'Soups', emoji: '🥘' }, { id: 'swallows', label: 'Swallows', emoji: '🟡' },
];

export default function NigerianFoodExplorer() {
  const difficulty = useGameSettings((state) => state.difficulty);
  const [category, setCategory] = useState<FoodCategory>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const visibleFoods = useMemo(() => category === 'all' ? FOODS : FOODS.filter((food) => food.category === category), [category]);
  const selectedFood = FOODS.find((food) => food.id === selectedId) ?? null;

  function chooseCategory(nextCategory: FoodCategory) {
    setCategory(nextCategory);
    setSelectedId(null);
  }

  return (
    <div className="explorer">
      <p className="game-intro">Tap a picture to learn its name and how it is made.</p>

      <nav className="game-tabs" aria-label="Food categories">
        {FILTERS.map((filter) => (
          <button type="button" key={filter.id} aria-pressed={category === filter.id} onClick={() => chooseCategory(filter.id)}>
            <span aria-hidden="true">{filter.emoji}</span> {filter.label}
          </button>
        ))}
      </nav>

      <section className="game-tiles" aria-label="Nigerian foods">
        {visibleFoods.map((item) => (
          <button type="button" key={item.id} className="game-tile" aria-pressed={selectedId === item.id} onClick={() => setSelectedId(item.id)}>
            <img src={item.image} alt="" loading="lazy" />
            <strong>{item.name}</strong>
            <span>{item.category === 'soups' ? 'Soup' : 'Swallow'}</span>
          </button>
        ))}
      </section>

      {selectedFood && (
        <section className="game-detail" aria-live="polite">
          <img src={selectedFood.image} alt={selectedFood.alt} />
          <div>
            <h2>{selectedFood.name}</h2>
            <p>{selectedFood.shortFact}</p>
            {difficulty !== 'beginner' && <p><strong>Often made with:</strong> {selectedFood.madeWith}</p>}
            {difficulty === 'challenge' && (
              <>
                <p><strong>Did you know?</strong> {selectedFood.extraFact}</p>
                <p><strong>Often enjoyed with:</strong> {selectedFood.enjoyedWith}</p>
              </>
            )}
          </div>
          <button type="button" className="close-button" aria-label="Close" onClick={() => setSelectedId(null)}>×</button>
        </section>
      )}
    </div>
  );
}
