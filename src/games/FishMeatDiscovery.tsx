import { useMemo, useState } from 'react';
import { useGameSettings } from '../settings/gameSettings';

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

export default function FishMeatDiscovery() {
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
    <div className="explorer">
      <p className="game-intro">Tap a picture to discover fish, meat and poultry.</p>

      <nav className="game-tabs" aria-label="Filter foods">
        {FILTERS.map((filter) => (
          <button type="button" key={filter.id} aria-pressed={group === filter.id} onClick={() => selectGroup(filter.id)}>
            <span aria-hidden="true">{filter.emoji}</span> {filter.label}
          </button>
        ))}
      </nav>

      <section className="game-tiles" aria-label="Fish and meat foods">
        {visibleItems.map((item) => (
          <button type="button" key={item.id} className="game-tile" aria-pressed={selectedId === item.id} onClick={() => { setSelectedId(item.id); setShowClue(false); }}>
            <img src={item.image} alt="" loading="lazy" />
            <strong>{item.name}</strong>
            <span>{item.group === 'fish' ? 'Fish' : 'Meat and poultry'}</span>
          </button>
        ))}
      </section>

      {selected && (
        <section className="game-detail" aria-live="polite">
          <img src={selected.image} alt={selected.alt} />
          <div>
            <h2>{selected.name}</h2>
            <p>{selected.simple}</p>
            {difficulty !== 'beginner' && <p>{selected.detail}</p>}
            {difficulty === 'challenge' && (
              <>
                <button type="button" className="game-button is-quiet" onClick={() => setShowClue((value) => !value)} aria-expanded={showClue}>
                  {showClue ? 'Hide my clue' : 'Show me a clue'}
                </button>
                {showClue && <p>💡 {selected.clue}</p>}
              </>
            )}
          </div>
          <button type="button" className="close-button" aria-label="Close" onClick={() => setSelectedId(null)}>×</button>
        </section>
      )}
    </div>
  );
}
