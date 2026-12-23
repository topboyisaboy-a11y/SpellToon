import { useState } from 'react';
import { FRUITS, type Fruit } from '../engine/ehaan/games/fruits/fruitData';
import { useGameSettings, type GameDifficulty } from '../settings/gameSettings';
import './WhereDoFruitsGrow.css';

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

  const progress = complete ? 100 : ((round + 1) / ROUND_COUNT) * 100;

  return (
    <div className="fruit-growth-game">
      <div className="fruit-growth-top">
        <button type="button" onClick={onExit}>← Back to Green Farm</button>
        <span>⭐ {score}</span>
      </div>

      {complete ? (
        <section className="fruit-growth-result">
          <div className="fruit-growth-result-icon">{score === ROUND_COUNT ? '🏆' : '🌳'}</div>
          <p className="fruit-growth-eyebrow">GREEN FARM ADVENTURE</p>
          <h1>Fruit growing adventure complete!</h1>
          <strong className="fruit-growth-final-score">{score} / {ROUND_COUNT}</strong>
          <p>{score === ROUND_COUNT ? 'Wonderful work! You know where these fruits grow.' : 'Great exploring! Keep discovering how fruit plants grow.'}</p>
          <button className="fruit-growth-primary" type="button" onClick={restart}>Play Again ↻</button>
          <button className="fruit-growth-secondary" type="button" onClick={onExit}>Return to Green Farm</button>
        </section>
      ) : (
        <>
          <div className="fruit-growth-progress-label">
            <span>DISCOVERY {round + 1} OF {ROUND_COUNT}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="fruit-growth-progress"><div style={{ width: progress + '%' }} /></div>

          <section className="fruit-growth-card">
            <p className="fruit-growth-eyebrow">WHERE DOES IT GROW?</p>
            <h1>Where does this fruit grow?</h1>
            <p className="fruit-growth-instruction">Look at the fruit. Choose the plant it grows on.</p>

            <div className="fruit-growth-fruit">
              <span aria-hidden="true">{current.fruit.emoji}</span>
              <strong>{current.fruit.name}</strong>
              <small>{current.fruit.localName}</small>
            </div>

            <div className="fruit-growth-options" aria-label="Choose where the fruit grows">
              {current.options.map((option) => (
                <button
                  type="button"
                  key={option}
                  disabled={checked}
                  className={`fruit-growth-option ${selected === option ? 'is-selected' : ''} ${checked && option === current.fruit.growsOn ? 'is-correct' : ''} ${checked && selected === option && selected !== current.fruit.growsOn ? 'is-wrong' : ''}`}
                  onClick={() => setSelected(option)}
                >
                  <span aria-hidden="true">{option.toLowerCase().includes('vine') ? '🌿' : option.toLowerCase().includes('palm') ? '🌴' : option.toLowerCase().includes('tree') ? '🌳' : '🪴'}</span>
                  {option}
                  {checked && option === current.fruit.growsOn ? ' ✓' : checked && selected === option ? ' ✕' : ''}
                </button>
              ))}
            </div>

            {checked && (
              <div className={`fruit-growth-feedback ${selected === current.fruit.growsOn ? 'feedback-correct' : 'feedback-try-again'}`}>
                <strong>{selected === current.fruit.growsOn ? '🎉 That’s right!' : `🌱 It grows on ${current.fruit.growsOn.toLowerCase()}.`}</strong>
                <p>{current.fruit.fact}</p>
              </div>
            )}

            <div className="fruit-growth-actions">
              <button className="fruit-growth-primary" type="button" onClick={checkAnswer} disabled={!selected || checked}>Check Answer</button>
              <button className="fruit-growth-primary" type="button" onClick={nextRound} disabled={!checked}>{round === ROUND_COUNT - 1 ? 'Finish Adventure →' : 'Next Fruit →'}</button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
