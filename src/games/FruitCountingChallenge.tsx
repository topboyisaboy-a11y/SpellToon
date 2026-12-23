import { useState } from 'react';
import { FRUITS } from '../engine/ehaan/games/fruits/fruitData';
import { useGameSettings, type GameDifficulty } from '../settings/gameSettings';
import './FruitCountingChallenge.css';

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

  const progress = complete ? 100 : ((round + 1) / ROUND_COUNT) * 100;

  return (
    <div className="fruit-count-game">
      <div className="fruit-count-top">
        <button type="button" onClick={onExit}>← Back to Green Farm</button>
        <span>⭐ {score}</span>
      </div>

      {complete ? (
        <section className="fruit-count-result">
          <div className="fruit-count-result-icon">{score === ROUND_COUNT ? '🏆' : '🍉'}</div>
          <p className="fruit-count-eyebrow">GREEN FARM ADVENTURE</p>
          <h1>Fruit Counting complete!</h1>
          <strong className="fruit-count-final-score">{score} / {ROUND_COUNT}</strong>
          <p>{score === ROUND_COUNT ? 'Amazing counting! You got every answer right.' : 'Well done! Every round is a chance to practise counting.'}</p>
          <button className="fruit-count-primary" type="button" onClick={restart}>Play Again ↻</button>
          <button className="fruit-count-secondary" type="button" onClick={onExit}>Return to Green Farm</button>
        </section>
      ) : (
        <>
          <div className="fruit-count-progress-label">
            <span>ROUND {round + 1} OF {ROUND_COUNT}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="fruit-count-progress"><div style={{ width: progress + '%' }} /></div>

          <section className="fruit-count-card">
            <p className="fruit-count-eyebrow">COUNT THE FRUIT</p>
            <h1>How many {current.name.toLowerCase()} can you see?</h1>
            <p className="fruit-count-instruction">Look carefully. Count each fruit one time.</p>

            <div className="fruit-count-fruits" aria-label={current.count + ' ' + current.name + ' fruits'}>
              {Array.from({ length: current.count }, (_, index) => (
                <span className="fruit-count-fruit" key={index} aria-hidden="true">{current.emoji}</span>
              ))}
            </div>

            <div className="fruit-count-options" aria-label="Choose the number">
              {current.options.map((number) => (
                <button
                  type="button"
                  key={number}
                  disabled={checked}
                  className={`fruit-count-option ${selected === number ? 'is-selected' : ''} ${checked && number === current.count ? 'is-correct' : ''} ${checked && selected === number && selected !== current.count ? 'is-wrong' : ''}`}
                  onClick={() => setSelected(number)}
                >
                  {number}
                  {checked && number === current.count ? ' ✓' : checked && selected === number ? ' ✕' : ''}
                </button>
              ))}
            </div>

            {checked && (
              <div className={`fruit-count-feedback ${selected === current.count ? 'feedback-correct' : 'feedback-try-again'}`}>
                <strong>{selected === current.count ? '🎉 That’s right!' : `🌱 There are ${current.count} fruits.`}</strong>
                <p>{current.name} is one of the fruits you can discover in Nigeria and across Africa.</p>
              </div>
            )}

            <div className="fruit-count-actions">
              <button className="fruit-count-primary" type="button" onClick={checkAnswer} disabled={selected === null || checked}>Check Answer</button>
              <button className="fruit-count-primary" type="button" onClick={nextRound} disabled={!checked}>{round === ROUND_COUNT - 1 ? 'Finish Adventure →' : 'Next Round →'}</button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
