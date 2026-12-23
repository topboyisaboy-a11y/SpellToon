import { useState } from 'react';
import { useGameSettings, type GameDifficulty } from '../settings/gameSettings';
import './PlantASeed.css';

type PlantingStep = {
  title: string;
  question: string;
  options: string[];
  answer: string;
  emoji: string;
  fact: string;
};

const STEPS: PlantingStep[] = [
  { title: 'Choose a seed', question: 'What do we put in the soil to begin growing a plant?', options: ['A seed', 'A stone', 'A spoon', 'A toy'], answer: 'A seed', emoji: '🌰', fact: 'A seed contains a tiny young plant. With the right care, it can begin to grow.' },
  { title: 'Prepare the soil', question: 'Where should we place the seed?', options: ['In soft soil', 'On a chair', 'Inside a shoe', 'On a plate'], answer: 'In soft soil', emoji: '🪴', fact: 'Healthy soil helps hold the seed and gives growing roots a place to spread.' },
  { title: 'Give it water', question: 'What should we give the seed to help it begin growing?', options: ['A little water', 'Soft drink', 'Cooking oil', 'Paint'], answer: 'A little water', emoji: '💧', fact: 'Water helps a seed wake up and start to sprout. The soil should be damp, not flooded.' },
  { title: 'Find the sunshine', question: 'What helps a young plant make its food as it grows?', options: ['Sunlight', 'A blanket', 'A torch kept off', 'A loud drum'], answer: 'Sunlight', emoji: '☀️', fact: 'Leaves use sunlight, air and water to help the plant make its own food.' },
  { title: 'Watch it grow', question: 'Which part usually grows down into the soil first?', options: ['The root', 'A flower', 'A fruit', 'A bird'], answer: 'The root', emoji: '🌱', fact: 'Roots grow into the soil to take in water and help hold the plant in place.' },
];

const OPTION_COUNTS: Record<GameDifficulty, number> = { beginner: 2, growing: 3, challenge: 4 };

function shuffle<T,>(items: T[]): T[] {
  return [...items].sort(() => Math.random() - 0.5);
}

function optionsFor(step: PlantingStep, difficulty: GameDifficulty) {
  const wrong = shuffle(step.options.filter((option) => option !== step.answer));
  return shuffle([step.answer, ...wrong.slice(0, OPTION_COUNTS[difficulty] - 1)]);
}

interface PlantASeedProps {
  onExit: () => void;
}

export default function PlantASeed({ onExit }: PlantASeedProps) {
  const difficulty = useGameSettings((state) => state.difficulty);
  const [stepIndex, setStepIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [complete, setComplete] = useState(false);
  const step = STEPS[stepIndex];
  const options = optionsFor(step, difficulty);
  const progress = complete ? 100 : ((stepIndex + 1) / STEPS.length) * 100;

  function checkAnswer() {
    if (!selected || checked) return;
    if (selected === step.answer) setScore((value) => value + 1);
    setChecked(true);
  }

  function nextStep() {
    if (stepIndex === STEPS.length - 1) {
      setComplete(true);
      return;
    }
    setStepIndex((value) => value + 1);
    setSelected(null);
    setChecked(false);
  }

  function restart() {
    setStepIndex(0);
    setSelected(null);
    setChecked(false);
    setScore(0);
    setComplete(false);
  }

  return (
    <div className="plant-seed-game">
      <div className="plant-seed-top">
        <button type="button" onClick={onExit}>← Back to Green Farm</button>
        <span>⭐ {score}</span>
      </div>

      {complete ? (
        <section className="plant-seed-result">
          <div className="plant-seed-result-art" aria-hidden="true">🌻</div>
          <p className="plant-seed-eyebrow">GREEN FARM ADVENTURE</p>
          <h1>You grew a little plant!</h1>
          <strong className="plant-seed-score">{score} / {STEPS.length}</strong>
          <p>{score === STEPS.length ? 'Amazing work, little gardener! You know what a seed needs.' : 'Lovely learning! Keep practising and caring for plants.'}</p>
          <div className="plant-seed-growth-strip" aria-label="Seed growing into a plant">
            <span>🌰</span><span>→</span><span>🌱</span><span>→</span><span>🌿</span><span>→</span><span>🌻</span>
          </div>
          <button className="plant-seed-primary" type="button" onClick={restart}>Plant Again ↻</button>
          <button className="plant-seed-secondary" type="button" onClick={onExit}>Return to Green Farm</button>
        </section>
      ) : (
        <>
          <div className="plant-seed-progress-label">
            <span>PLANTING STEP {stepIndex + 1} OF {STEPS.length}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="plant-seed-progress"><div style={{ width: progress + '%' }} /></div>

          <section className="plant-seed-card">
            <p className="plant-seed-eyebrow">LET'S GROW A PLANT</p>
            <h1>{step.title}</h1>
            <div className="plant-seed-scene" aria-hidden="true">
              <span className="plant-seed-sun">☀️</span>
              <span className="plant-seed-cloud">☁️</span>
              <span className="plant-seed-illustration">{step.emoji}</span>
              <span className="plant-seed-ground">━━━━━━━━━━━━━━━━</span>
            </div>
            <h2>{step.question}</h2>
            <p className="plant-seed-instruction">Choose the best answer to help your plant.</p>

            <div className="plant-seed-options" aria-label="Choose an answer">
              {options.map((option) => (
                <button
                  type="button"
                  key={option}
                  disabled={checked}
                  className={`plant-seed-option ${selected === option ? 'is-selected' : ''} ${checked && option === step.answer ? 'is-correct' : ''} ${checked && selected === option && selected !== step.answer ? 'is-wrong' : ''}`}
                  onClick={() => setSelected(option)}
                >
                  {option}
                  {checked && option === step.answer ? ' ✓' : checked && selected === option ? ' ✕' : ''}
                </button>
              ))}
            </div>

            {checked && (
              <div className={`plant-seed-feedback ${selected === step.answer ? 'feedback-correct' : 'feedback-try-again'}`}>
                <strong>{selected === step.answer ? '🌟 Well done!' : `🌱 The answer is: ${step.answer}.`}</strong>
                <p>{step.fact}</p>
              </div>
            )}

            <div className="plant-seed-actions">
              <button className="plant-seed-primary" type="button" onClick={checkAnswer} disabled={!selected || checked}>Check Answer</button>
              <button className="plant-seed-primary" type="button" onClick={nextStep} disabled={!checked}>
                {stepIndex === STEPS.length - 1 ? 'Finish Planting →' : 'Next Step →'}
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
