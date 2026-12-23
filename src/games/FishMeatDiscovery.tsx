import { useMemo, useState } from 'react';
import { useGameSettings, DIFFICULTY_LEVELS } from '../settings/gameSettings';
import './FishMeatDiscovery.css';

type FoodGroup = 'all' | 'fish' | 'meat';
type DiscoveryItem = {
  id: string;
  name: string;
  group: Exclude<FoodGroup, 'all'>;
  image: string;
  alt: string;
  simple: string;
  detail: string;
  clue: string;
};

const ITEMS: DiscoveryItem[] = [
  {
    id: 'whole-fish', name: 'Fish', group: 'fish',
    image: '/assets/market-square/food/protein/whole-fish.png',
    alt: 'Whole fish prepared for cooking',
    simple: 'Fish live in water. People prepare fish in many different ways.',
    detail: 'Fish can be grilled, fried, smoked or cooked in soups and stews. Different communities enjoy different kinds of fish.',
    clue: 'Fish come from water.',
  },
  {
    id: 'fish-stew', name: 'Fish Stew', group: 'fish',
    image: '/assets/market-square/food/soups-and-meals/fish-stew-bowl.png',
    alt: 'A bowl of fish stew',
    simple: 'Fish can be cooked in a tasty tomato and pepper stew.',
    detail: 'Fish stew is often prepared with tomatoes, pepper, onions and seasoning. Recipes vary between homes.',
    clue: 'Can you spot the fish in this meal?',
  },
  {
    id: 'fried-chicken', name: 'Fried Chicken', group: 'meat',
    image: '/assets/market-square/food/protein/fried-chicken.png',
    alt: 'Pieces of fried chicken',
    simple: 'Chicken is poultry. It comes from a bird raised on a farm.',
    detail: 'Chicken can be boiled, grilled, roasted or fried before being added to meals.',
    clue: 'Chicken is a bird, not a fish.',
  },
  {
    id: 'grilled-meat', name: 'Grilled Meat', group: 'meat',
    image: '/assets/market-square/food/protein/grilled-meat.png',
    alt: 'Pieces of grilled meat',
    simple: 'Meat can come from animals such as cows and goats.',
    detail: 'Meat is prepared in many ways. In Nigeria, grilled meat may be seasoned with spices and served as a snack or with a meal.',
    clue: 'Meat can come from farm animals.',
  },
  {
    id: 'tomato-meat-stew', name: 'Meat Stew', group: 'meat',
    image: '/assets/market-square/food/soups-and-meals/tomato-meat-stew.png',
    alt: 'A bowl of tomato stew with meat',
    simple: 'Meat can be cooked in a tomato stew.',
    detail: 'A tomato-based meat stew can be served with rice, yam and other foods. Ingredients differ from one kitchen to another.',
    clue: 'Look for pieces of meat in the stew.',
  },
];

const FILTERS: { id: FoodGroup; label: string; emoji: string }[] = [
  { id: 'all', label: 'All', emoji: '🍽️' },
  { id: 'fish', label: 'Fish', emoji: '🐟' },
  { id: 'meat', label: 'Meat & Poultry', emoji: '🍗' },
];

interface FishMeatDiscoveryProps { onExit: () => void; }

export default function FishMeatDiscovery({ onExit }: FishMeatDiscoveryProps) {
  const difficulty = useGameSettings((state) => state.difficulty);
  const [group, setGroup] = useState<FoodGroup>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showClue, setShowClue] = useState(false);
  const visibleItems = useMemo(() => group === 'all' ? ITEMS : ITEMS.filter((item) => item.group === group), [group]);
  const selected = ITEMS.find((item) => item.id === selectedId) ?? null;

  const selectGroup = (next: FoodGroup) => {
    setGroup(next);
    setSelectedId(null);
    setShowClue(false);
  };

  return (
    <main className="fish-meat-discovery">
      <header className="fmd-header">
        <button className="fmd-back" onClick={onExit}>← Back to Market Square</button>
        <span className="fmd-level">⭐ {DIFFICULTY_LEVELS[difficulty].label}</span>
      </header>

      <section className="fmd-hero">
        <span aria-hidden="true">🐟</span>
        <div>
          <p className="fmd-eyebrow">MARKET SQUARE DISCOVERY</p>
          <h1>Fish & Meat Discovery</h1>
          <p>Explore foods from fish, farm animals and poultry. Tap a picture to learn more.</p>
        </div>
      </section>

      <nav className="fmd-filters" aria-label="Filter foods">
        {FILTERS.map((filter) => (
          <button key={filter.id} className={group === filter.id ? 'fmd-filter fmd-filter-active' : 'fmd-filter'} onClick={() => selectGroup(filter.id)} aria-pressed={group === filter.id}>
            <span aria-hidden="true">{filter.emoji}</span> {filter.label}
          </button>
        ))}
      </nav>

      <p className="fmd-count">Choose a food to discover more · {visibleItems.length} pictures</p>

      <section className="fmd-grid" aria-label="Fish and meat foods">
        {visibleItems.map((item) => (
          <button key={item.id} className={selectedId === item.id ? 'fmd-card fmd-card-selected' : 'fmd-card'} onClick={() => { setSelectedId(item.id); setShowClue(false); }} aria-pressed={selectedId === item.id}>
            <span className="fmd-image"><img src={item.image} alt={item.alt} loading="lazy" /></span>
            <strong>{item.name}</strong>
            <span className="fmd-type">{item.group === 'fish' ? 'FISH' : 'MEAT & POULTRY'}</span>
          </button>
        ))}
      </section>

      {selected && (
        <section className="fmd-detail" aria-live="polite">
          <img src={selected.image} alt={selected.alt} />
          <div className="fmd-detail-copy">
            <p className="fmd-eyebrow">LET'S LEARN</p>
            <h2>{selected.name}</h2>
            <p>{selected.simple}</p>
            {difficulty !== 'beginner' && <p>{selected.detail}</p>}
            {difficulty === 'challenge' && (
              <div className="fmd-clue-area">
                <button onClick={() => setShowClue((value) => !value)} aria-expanded={showClue}>
                  {showClue ? 'Hide my clue' : 'Show me a clue'} {showClue ? '↑' : '↓'}
                </button>
                {showClue && <p className="fmd-clue">💡 {selected.clue}</p>}
              </div>
            )}
            <button className="fmd-close" onClick={() => setSelectedId(null)}>Back to all pictures</button>
          </div>
        </section>
      )}

      <footer className="fmd-footer">
        <span>🌟 Every food has a story!</span>
        <span>{DIFFICULTY_LEVELS[difficulty].description}</span>
      </footer>
    </main>
  );
}
