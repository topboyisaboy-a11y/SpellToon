import { useMemo, useState } from 'react';
import { useGameSettings, DIFFICULTY_LEVELS } from '../settings/gameSettings';
import './NigerianFoodExplorer.css';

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

interface NigerianFoodExplorerProps { onExit: () => void; }

export default function NigerianFoodExplorer({ onExit }: NigerianFoodExplorerProps) {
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
    <main className="food-explorer">
      <header className="food-explorer-header">
        <button className="food-explorer-back" onClick={onExit}>← Back to Market Square</button>
        <span className="food-explorer-level">🌟 {DIFFICULTY_LEVELS[difficulty].label}</span>
      </header>
      <section className="food-explorer-intro">
        <span className="food-explorer-hero" aria-hidden="true">🍲</span>
        <div>
          <p className="food-explorer-eyebrow">MARKET SQUARE DISCOVERY</p>
          <h1>Explore Nigerian Food</h1>
          <p>Look closely, learn the names and discover how some favourite soups and swallows are made.</p>
        </div>
      </section>
      <nav className="food-explorer-filters" aria-label="Food categories">
        {FILTERS.map((filter) => (
          <button key={filter.id} className={category === filter.id ? 'food-filter food-filter-active' : 'food-filter'} onClick={() => chooseCategory(filter.id)} aria-pressed={category === filter.id}>
            <span aria-hidden="true">{filter.emoji}</span> {filter.label}
          </button>
        ))}
      </nav>
      <p className="food-explorer-count">Choose a picture to discover more ({visibleFoods.length} foods)</p>
      <section className="food-explorer-grid" aria-label="Nigerian foods">
        {visibleFoods.map((food) => (
          <button type="button" key={food.id} className={selectedId === food.id ? 'food-explorer-card food-explorer-card-selected' : 'food-explorer-card'} onClick={() => setSelectedId(food.id)} aria-pressed={selectedId === food.id}>
            <span className="food-explorer-card-image"><img src={food.image} alt={food.alt} loading="lazy" /></span>
            <strong>{food.name}</strong>
            <span className="food-explorer-card-type">{food.category === 'soups' ? 'SOUP' : 'SWALLOW'}</span>
          </button>
        ))}
      </section>
      {selectedFood && (
        <section className="food-explorer-detail" aria-live="polite">
          <img src={selectedFood.image} alt={selectedFood.alt} />
          <div className="food-explorer-detail-copy">
            <p className="food-explorer-eyebrow">LET'S DISCOVER</p>
            <h2>{selectedFood.name}</h2>
            <p>{selectedFood.shortFact}</p>
            {difficulty !== 'beginner' && <p><strong>Often made with:</strong> {selectedFood.madeWith}</p>}
            {difficulty === 'challenge' && (
              <>
                <p><strong>Did you know?</strong> {selectedFood.extraFact}</p>
                <p><strong>Often enjoyed with:</strong> {selectedFood.enjoyedWith}</p>
              </>
            )}
            <button className="food-explorer-close-detail" onClick={() => setSelectedId(null)}>Back to all pictures</button>
          </div>
        </section>
      )}
      <footer className="food-explorer-footer">
        <span>🧡 Keep exploring!</span>
        <span>{DIFFICULTY_LEVELS[difficulty].description}</span>
      </footer>
    </main>
  );
}
