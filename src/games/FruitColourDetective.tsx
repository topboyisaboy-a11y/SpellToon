import { useState } from 'react';
import { FRUITS, type Fruit } from '../engine/ehaan/games/fruits/fruitData';
import { useGameSettings, type GameDifficulty } from '../settings/gameSettings';
import { FruitPicture, GameResult, QuizBoard } from './GameKit';

type FruitRound = {
  fruit: Fruit;
  part: 'outside' | 'inside';
  answer: string;
  options: string[];
};

const COLOURS = [
  'Green', 'Yellow', 'Red', 'Orange', 'Brown', 'Purple', 'Dark purple',
  'White', 'Cream', 'Pink', 'Pale green', 'Reddish brown', 'Dark brown',
  'Pale cream', 'Black'
];

const ROUND_COUNT = 6;

function colourChoices(value: string): string[] {
  return value.split(/,| or /i).map((colour) => {
    const clean = colour.trim();
    return clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();
  }).filter(Boolean);
}

function makeRound(difficulty: GameDifficulty): FruitRound {
  const fruit = FRUITS[Math.floor(Math.random() * FRUITS.length)];
  const part: FruitRound['part'] =
    difficulty === 'beginner' ? 'outside' :
    difficulty === 'growing' ? (Math.random() > 0.5 ? 'outside' : 'inside') :
    (Math.random() > 0.5 ? 'inside' : 'outside');

  const answerPool = colourChoices(part === 'outside' ? fruit.outsideColor : fruit.insideColor);
  const answer = answerPool[Math.floor(Math.random() * answerPool.length)];
  const optionCount = difficulty === 'beginner' ? 3 : difficulty === 'growing' ? 4 : 5;
  const distractors = COLOURS.filter((colour) => !answerPool.includes(colour));
  const options = [answer];
  while (options.length < optionCount && distractors.length) {
    const index = Math.floor(Math.random() * distractors.length);
    options.push(distractors.splice(index, 1)[0]);
  }
  return { fruit, part, answer, options: options.sort(() => Math.random() - 0.5) };
}

interface FruitColourDetectiveProps {
  onExit: () => void;
}

export default function FruitColourDetective({ onExit }: FruitColourDetectiveProps) {
  const difficulty = useGameSettings((state) => state.difficulty);
  const [round, setRound] = useState(0);
  const [current, setCurrent] = useState(() => makeRound(difficulty));
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [complete, setComplete] = useState(false);

  function checkAnswer() {
    if (!selected || checked) return;
    if (selected === current.answer) setScore((value) => value + 1);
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

  const swatch = (colour: string) => {
    const key = colour.toLowerCase();
    if (key.includes('reddish')) return '#a64b32';
    if (key.includes('pale green')) return '#a8c58a';
    if (key.includes('dark purple')) return '#56316f';
    if (key.includes('purple')) return '#8652a6';
    if (key.includes('cream') || key.includes('pale cream')) return '#f2e4bd';
    if (key.includes('white')) return '#ffffff';
    if (key.includes('pink')) return '#e99ab6';
    if (key.includes('orange')) return '#f39a32';
    if (key.includes('yellow')) return '#f4d34e';
    if (key.includes('red')) return '#d94b43';
    if (key.includes('brown')) return '#875334';
    if (key.includes('black')) return '#292929';
    if (key.includes('green')) return '#54a65c';
    return '#b7b7b7';
  };

  if (complete) {
    return (
      <GameResult
        emoji={score === ROUND_COUNT ? '🏆' : '🎨'}
        title="Colour Detective complete!"
        score={score}
        total={ROUND_COUNT}
        againLabel="Play again"
        onAgain={restart}
        exitLabel="Back to Green Farm"
        onExit={onExit}
      >
        <p>{score === ROUND_COUNT ? 'Brilliant detective work! You spotted every colour.' : 'Great exploring! You learned more about fruit colours.'}</p>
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
      title={`What colour is the ${current.part} of this fruit?`}
      optionArt={(colour) => <span className="game-swatch" style={{ backgroundColor: swatch(colour) }} />}
      options={current.options}
      selected={selected ? [selected] : []}
      correct={[current.answer]}
      checked={checked}
      onChoose={setSelected}
      onCheck={checkAnswer}
      onNext={nextRound}
      nextLabel={round === ROUND_COUNT - 1 ? 'Finish' : 'Next fruit'}
      feedbackTitle={selected === current.answer ? '🎉 You found the colour!' : `🌱 The answer is ${current.answer}.`}
    >
      <p>Outside: {current.fruit.outsideColor}. Inside: {current.fruit.insideColor}.</p>
      <p>{current.fruit.fact}</p>
    </QuizBoard>
  );
}
