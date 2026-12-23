import { useState } from 'react';
import { FRUITS, type Fruit } from '../engine/ehaan/games/fruits/fruitData';
import { useGameSettings, type GameDifficulty } from '../settings/gameSettings';
import { FruitPicture, GameResult, QuizBoard } from './GameKit';

type Round = {
  fruit: Fruit;
  options: string[];
};

const ROUND_COUNT = 6;

function shuffle<T,>(items: T[]): T[] {
  return [...items].sort(() => Math.random() - 0.5);
}

function makeRound(difficulty: GameDifficulty, usedIds: string[]): Round {
  const available = FRUITS.filter((fruit) => !usedIds.includes(fruit.id));
  const fruit = available[Math.floor(Math.random() * available.length)] ?? FRUITS[0];
  const optionCount: Record<GameDifficulty, number> = {
    beginner: 3,
    growing: 4,
    challenge: 5,
  };
  const growers = [...new Set(FRUITS.map((item) => item.growsOn))];
  const distractors = shuffle(growers.filter((grower) => grower !== fruit.growsOn))
    .slice(0, optionCount[difficulty] - 1);
  return { fruit, options: shuffle([fruit.growsOn, ...distractors]) };
}

interface WhereDoFruitsGrowProps {
  onExit: () => void;
}

function plantEmoji(plant: string): string {
  const name = plant.toLowerCase();
  if (name.includes('vine')) return '🌿';
  if (name.includes('palm')) return '🌴';
  if (name.includes('tree')) return '🌳';
  return '🪴';
}

export default function WhereDoFruitsGrow({ onExit }: WhereDoFruitsGrowProps) {
  const difficulty = useGameSettings((state) => state.difficulty);
  const [round, setRound] = useState(0);
  const [usedIds, setUsedIds] = useState<string[]>([]);
  const [current, setCurrent] = useState(() => makeRound(difficulty, []));
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [complete, setComplete] = useState(false);

  function checkAnswer() {
    if (!selected || checked) return;
    if (selected === current.fruit.growsOn) setScore((value) => value + 1);
    setChecked(true);
  }

  function nextRound() {
    if (round + 1 >= ROUND_COUNT) {
      setComplete(true);
      return;
    }
    const nextUsed = [...usedIds, current.fruit.id];
    setUsedIds(nextUsed);
    setRound((value) => value + 1);
    setCurrent(makeRound(difficulty, nextUsed));
    setSelected(null);
    setChecked(false);
  }

  function restart() {
    setRound(0);
    setUsedIds([]);
    setCurrent(makeRound(difficulty, []));
    setSelected(null);
    setChecked(false);
    setScore(0);
    setComplete(false);
  }


  if (complete) {
    return (
      <GameResult
        emoji={score === ROUND_COUNT ? '🏆' : '🌳'}
        title="You found where fruits grow!"
        score={score}
        total={ROUND_COUNT}
        againLabel="Play again"
        onAgain={restart}
        exitLabel="Back to Green Farm"
        onExit={onExit}
      >
        <p>{score === ROUND_COUNT ? 'Wonderful work! You know where these fruits grow.' : 'Great exploring! Keep discovering how fruit plants grow.'}</p>
      </GameResult>
    );
  }

  return (
    <QuizBoard
      noun="Fruit"
      index={round}
      total={ROUND_COUNT}
      score={score}
      art={<FruitPicture fruit={current.fruit} />}
      title="Where does this fruit grow?"
      prompt="Choose the plant it grows on."
      optionArt={(plant) => <span aria-hidden="true">{plantEmoji(plant)}</span>}
      options={current.options}
      selected={selected ? [selected] : []}
      correct={[current.fruit.growsOn]}
      checked={checked}
      onChoose={setSelected}
      onCheck={checkAnswer}
      onNext={nextRound}
      nextLabel={round === ROUND_COUNT - 1 ? 'Finish' : 'Next fruit'}
      feedbackTitle={selected === current.fruit.growsOn ? '🎉 That’s right!' : `🌱 It grows on ${current.fruit.growsOn.toLowerCase()}.`}
    >
      <p>{current.fruit.fact}</p>
    </QuizBoard>
  );
}
