import { useState } from 'react';
import { FRUITS, type Fruit } from '../engine/ehaan/games/fruits/fruitData';
import { useGameSettings, type GameDifficulty } from '../settings/gameSettings';
import './FruitColourDetective.css';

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
  return value.split(/,| or /i).map((colour) => {\n    const clean = colour.trim();\n    return clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();\n  }).filter(Boolean);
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

  const progress = complete ? 100 : ((round + 1) / ROUND_COUNT) * 100;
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

  return (
    <div className="fruit-colour-game">
      <div className="fruit-colour-top">
        <button type="button" onClick={onExit}>← Back to Green Farm</button>
        <span>⭐ {score}</span>
      </div>

      {complete ? (
        <section className="fruit-colour-result">
          <div className="fruit-colour-result-icon">{score === ROUND_COUNT ? '🏆' : '🎨'}</div>
          <p className="fruit-colour-eyebrow">GREEN FARM ADVENTURE</p>
          <h1>Colour Detective complete!</h1>
          <strong className="fruit-colour-final-score">{score} / {ROUND_COUNT}</strong>
          <p>{score === ROUND_COUNT ? 'Brilliant detective work! You spotted every colour.' : 'Great exploring! You learned more about fruit colours.'}</p>
          <button className="fruit-colour-primary" type="button" onClick={restart}>Play Again ↻</button>
          <button className="fruit-colour-secondary" type="button" onClick={onExit}>Return to Green Farm</button>
        </section>
      ) : (
        <>
          <div className="fruit-colour-progress-label">
            <span>ROUND {round + 1} OF {ROUND_COUNT}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="fruit-colour-progress"><div style={{ width: progress + '%' }} /></div>

          <section className="fruit-colour-card">
            <p className="fruit-colour-eyebrow">FRUIT COLOUR DETECTIVE</p>
            <h1>What colour is the {current.part} of this fruit?</h1>
            <p className="fruit-colour-instruction">Look at the fruit, then choose a colour.</p>

            <div className="fruit-colour-fruit">
              <span aria-hidden="true">{current.fruit.emoji}</span>
              <strong>{current.fruit.name}</strong>
              <small>{current.fruit.localName}</small>
            </div>

            <div className="fruit-colour-options">
              {current.options.map((colour) => (
                <button
                  type="button"
                  key={colour}
                  disabled={checked}
                  className={`fruit-colour-option ${selected === colour ? 'is-selected' : ''} ${checked && colour === current.answer ? 'is-correct' : ''} ${checked && selected === colour && selected !== current.answer ? 'is-wrong' : ''}`}
                  onClick={() => setSelected(colour)}
                >
                  <span className="fruit-colour-swatch" style={{ backgroundColor: swatch(colour) }} />
                  {colour}
                  {checked && colour === current.answer ? ' ✓' : checked && selected === colour ? ' ✕' : ''}
                </button>
              ))}
            </div>

            {checked && (
              <div className={`fruit-colour-feedback ${selected === current.answer ? 'feedback-correct' : 'feedback-try-again'}`}>
                <strong>{selected === current.answer ? '🎉 You found the colour!' : `🌱 The answer is ${current.answer}.`}</strong>
                <p>{current.fruit.name}: outside — {current.fruit.outsideColor}; inside — {current.fruit.insideColor}.</p>
                <p>{current.fruit.fact}</p>
              </div>
            )}

            <div className="fruit-colour-actions">
              <button className="fruit-colour-primary" type="button" onClick={checkAnswer} disabled={!selected || checked}>Check Answer</button>
              <button className="fruit-colour-primary" type="button" onClick={nextRound} disabled={!checked}>{round === ROUND_COUNT - 1 ? 'Finish Adventure →' : 'Next Fruit →'}</button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
