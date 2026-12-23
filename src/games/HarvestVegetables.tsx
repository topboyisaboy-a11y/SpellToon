import { useMemo, useState } from 'react';
import { useGameSettings, type GameDifficulty } from '../settings/gameSettings';
import './HarvestVegetables.css';

type Vegetable = {
  name: string;
  image: string;
  clue: string;
  fact: string;
  part: string;
};

const VEGETABLES: Vegetable[] = [
  {
    name: 'Leafy greens',
    image: '/assets/market-square/ingredients/vegetables-and-spices/leafy-greens.png',
    clue: 'Which crop do we pick for its green leaves?',
    fact: 'Leafy vegetables are harvested for their leaves. They are used in many Nigerian soups and meals.',
    part: 'Leaves',
  },
  {
    name: 'Tomatoes',
    image: '/assets/market-square/ingredients/vegetables-and-spices/tomatoes.png',
    clue: 'Which crop gives us juicy red produce for stew?',
    fact: 'Tomatoes grow on a plant. They are fruits in botany, but many people use them like vegetables in cooking.',
    part: 'Fruit',
  },
  {
    name: 'Onions',
    image: '/assets/market-square/ingredients/vegetables-and-spices/onions.png',
    clue: 'Which crop grows as a round bulb and adds flavour to food?',
    fact: 'The onion bulb grows mostly underground. Its green leaves grow above the soil.',
    part: 'Bulb',
  },
  {
    name: 'Red bell peppers',
    image: '/assets/market-square/ingredients/vegetables-and-spices/red-bell-peppers.png',
    clue: 'Which colourful crop can be red, yellow or green?',
    fact: 'Bell peppers grow on leafy plants. The colourful part we eat is the fruit of the plant.',
    part: 'Fruit',
  },
  {
    name: 'Garlic',
    image: '/assets/market-square/ingredients/vegetables-and-spices/garlic.png',
    clue: 'Which crop grows in a bulb made up of small cloves?',
    fact: 'A garlic bulb is made of smaller sections called cloves. Garlic adds a strong flavour to meals.',
    part: 'Bulb',
  },
  {
    name: 'Chilli peppers',
    image: '/assets/market-square/ingredients/vegetables-and-spices/red-chilli.png',
    clue: 'Which small pepper can make a meal taste hot?',
    fact: 'Chilli peppers grow on plants. Use only the amount that is right for the person eating the meal.',
    part: 'Fruit',
  },
];

const CHOICES: Record<GameDifficulty, number> = {
  beginner: 2,
  growing: 3,
  challenge: 5,
};

function shuffle<T,>(items: T[]): T[] {
  return [...items].sort(() => Math.random() - 0.5);
}

interface HarvestVegetablesProps {
  onExit: () => void;
}

export default function HarvestVegetables({ onExit }: HarvestVegetablesProps) {
  const difficulty = useGameSettings((state) => state.difficulty);
  const rounds = useMemo(
    () => shuffle(VEGETABLES).map((vegetable) => ({
      vegetable,
      options: shuffle([
        vegetable.name,
        ...shuffle(VEGETABLES.filter((item) => item.name !== vegetable.name))
          .slice(0, CHOICES[difficulty] - 1)
          .map((item) => item.name),
      ]),
    })),
    [difficulty]
  );
  const [roundIndex, setRoundIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const round = rounds[roundIndex];
  const progress = finished ? 100 : ((roundIndex + 1) / rounds.length) * 100;

  function checkAnswer() {
    if (!selected || checked) return;
    if (selected === round.vegetable.name) setScore((value) => value + 1);
    setChecked(true);
  }

  function nextRound() {
    if (roundIndex === rounds.length - 1) {
      setFinished(true);
      return;
    }
    setRoundIndex((value) => value + 1);
    setSelected(null);
    setChecked(false);
  }

  function restart() {
    setRoundIndex(0);
    setSelected(null);
    setChecked(false);
    setScore(0);
    setFinished(false);
  }

  return (
    <div className="harvest-game">
      <header className="harvest-topbar">
        <button type="button" onClick={onExit}>← Back to Green Farm</button>
        <span>⭐ {score}</span>
      </header>

      {finished ? (
        <section className="harvest-finish">
          <div className="harvest-finish-art" aria-hidden="true">🧺🥬🍅</div>
          <p className="harvest-kicker">GREEN FARM HARVEST</p>
          <h1>Wonderful harvesting!</h1>
          <strong className="harvest-final-score">{score} / {rounds.length}</strong>
          <p>You explored six crops and learned which parts of the plants we eat.</p>
          <button className="harvest-primary" type="button" onClick={restart}>Harvest Again ↻</button>
          <button className="harvest-secondary" type="button" onClick={onExit}>Return to Green Farm</button>
        </section>
      ) : (
        <>
          <div className="harvest-progress-label">
            <span>CROP {roundIndex + 1} OF {rounds.length}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="harvest-progress"><div style={{ width: progress + '%' }} /></div>

          <section className="harvest-card">
            <p className="harvest-kicker">LET'S HARVEST THE FARM</p>
            <h1>Find the right crop!</h1>
            <div className="harvest-picture">
              <img src={round.vegetable.image} alt={round.vegetable.name} />
            </div>
            <h2>{round.vegetable.clue}</h2>
            <p className="harvest-hint">Look closely at the crop, then choose its name.</p>

            <div className="harvest-options">
              {round.options.map((option) => (
                <button
                  type="button"
                  key={option}
                  disabled={checked}
                  className={`harvest-option ${selected === option ? 'is-selected' : ''} ${checked && option === round.vegetable.name ? 'is-correct' : ''} ${checked && selected === option && selected !== round.vegetable.name ? 'is-wrong' : ''}`}
                  onClick={() => setSelected(option)}
                >
                  {option}
                  {checked && option === round.vegetable.name ? ' ✓' : checked && selected === option ? ' ✕' : ''}
                </button>
              ))}
            </div>

            {checked && (
              <div className={`harvest-feedback ${selected === round.vegetable.name ? 'feedback-good' : 'feedback-help'}`}>
                <strong>{selected === round.vegetable.name ? '🌟 Great harvest!' : `🌱 This is ${round.vegetable.name}.`}</strong>
                <p>{round.vegetable.fact}</p>
                <small>Part we eat: {round.vegetable.part}</small>
              </div>
            )}

            <div className="harvest-actions">
              <button className="harvest-primary" type="button" onClick={checkAnswer} disabled={!selected || checked}>Check Crop</button>
              <button className="harvest-primary" type="button" onClick={nextRound} disabled={!checked}>
                {roundIndex === rounds.length - 1 ? 'Finish Harvest →' : 'Next Crop →'}
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
