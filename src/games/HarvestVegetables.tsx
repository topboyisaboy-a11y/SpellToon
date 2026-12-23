import { useMemo, useState } from 'react';
import { useGameSettings, type GameDifficulty } from '../settings/gameSettings';
import { GameResult, QuizBoard } from './GameKit';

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

  if (finished) {
    return (
      <GameResult
        emoji="🧺"
        title="Wonderful harvesting!"
        score={score}
        total={rounds.length}
        againLabel="Harvest again"
        onAgain={restart}
        exitLabel="Back to Green Farm"
        onExit={onExit}
      >
        <p>You explored six crops and learned which parts of the plants we eat.</p>
      </GameResult>
    );
  }

  return (
    <QuizBoard
      noun="Crop"
      index={roundIndex}
      total={rounds.length}
      score={score}
      art={<img src={round.vegetable.image} alt={checked ? round.vegetable.name : 'Mystery crop'} />}
      title={round.vegetable.clue}
      prompt="Look closely at the crop, then choose its name."
      checkLabel="Check crop"
      options={round.options}
      selected={selected ? [selected] : []}
      correct={[round.vegetable.name]}
      checked={checked}
      onChoose={setSelected}
      onCheck={checkAnswer}
      onNext={nextRound}
      nextLabel={roundIndex === rounds.length - 1 ? 'Finish harvest' : 'Next crop'}
      feedbackTitle={selected === round.vegetable.name ? '🌟 Great harvest!' : `🌱 This is ${round.vegetable.name}.`}
    >
      <p>{round.vegetable.fact}</p>
      <p>Part we eat: {round.vegetable.part}</p>
    </QuizBoard>
  );
}
