import { useState } from 'react';
import { FRUITS } from '../engine/ehaan/games/fruits/fruitData';
import { useGameSettings, type GameDifficulty } from '../settings/gameSettings';
import { GameResult, QuizBoard } from './GameKit';

type FruitRound = {
  emoji: string;
  name: string;
  count: number;
  options: number[];
};

const ROUND_COUNT = 6;

function makeRound(difficulty: GameDifficulty): FruitRound {
  const ranges: Record<GameDifficulty, [number, number]> = {
    beginner: [1, 5],
    growing: [3, 8],
    challenge: [6, 12],
  };
  const [minimum, maximum] = ranges[difficulty];
  const fruit = FRUITS[Math.floor(Math.random() * FRUITS.length)];
  const count = minimum + Math.floor(Math.random() * (maximum - minimum + 1));
  const values = new Set<number>([count]);

  while (values.size < 4) {
    const offset = Math.floor(Math.random() * 5) + 1;
    const candidate = Math.max(1, Math.min(maximum, count + (Math.random() > 0.5 ? offset : -offset)));
    values.add(candidate);
  }

  return {
    emoji: fruit.emoji,
    name: fruit.name,
    count,
    options: [...values].sort(() => Math.random() - 0.5),
  };
}

interface FruitCountingChallengeProps {
  onExit: () => void;
}

export default function FruitCountingChallenge({ onExit }: FruitCountingChallengeProps) {
  const difficulty = useGameSettings((state) => state.difficulty);
  const [round, setRound] = useState(0);
  const [current, setCurrent] = useState(() => makeRound(difficulty));
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [complete, setComplete] = useState(false);

  function checkAnswer() {
    if (selected === null || checked) return;
    if (selected === current.count) setScore((value) => value + 1);
    setChecked(true);
  }

  function nextRound() {
    if (round + 1 >= ROUND_COUNT) {
      setComplete(true);
      return;
    }
    setRound((value) => value + 1);
    setCurrent(makeRound(difficulty));
    setSelected(null);
    setChecked(false);
  }

  function restart() {
    setRound(0);
    setCurrent(makeRound(difficulty));
    setSelected(null);
    setChecked(false);
    setScore(0);
    setComplete(false);
  }


  if (complete) {
    return (
      <GameResult
        emoji={score === ROUND_COUNT ? '🏆' : '🍉'}
        title="Fruit Counting complete!"
        score={score}
        total={ROUND_COUNT}
        againLabel="Play again"
        onAgain={restart}
        exitLabel="Back to Green Farm"
        onExit={onExit}
      >
        <p>{score === ROUND_COUNT ? 'Amazing counting! You got every answer right.' : 'Well done! Every round is a chance to practise counting.'}</p>
      </GameResult>
    );
  }

  return (
    <QuizBoard
      noun="Round"
      index={round}
      total={ROUND_COUNT}
      score={score}
      art={
        <div className="game-count" role="img" aria-label={`Some ${current.name} fruits to count`}>
          {Array.from({ length: current.count }, (_, index) => (
            <span key={index}>{current.emoji}</span>
          ))}
        </div>
      }
      title="How many fruits can you see?"
      prompt="Look carefully. Count each fruit one time."
      options={current.options.map(String)}
      selected={selected === null ? [] : [String(selected)]}
      correct={[String(current.count)]}
      checked={checked}
      onChoose={(number) => setSelected(Number(number))}
      onCheck={checkAnswer}
      onNext={nextRound}
      nextLabel={round === ROUND_COUNT - 1 ? 'Finish' : 'Next round'}
      feedbackTitle={selected === current.count ? '🎉 That’s right!' : `🌱 There are ${current.count} fruits.`}
    >
      <p>{current.name} is one of the fruits you can discover in Nigeria and across Africa.</p>
    </QuizBoard>
  );
}
