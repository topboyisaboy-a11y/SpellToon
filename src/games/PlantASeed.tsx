import { useState } from 'react';
import { useGameSettings, type GameDifficulty } from '../settings/gameSettings';
import { GameResult, QuizBoard } from './GameKit';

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

  if (complete) {
    return (
      <GameResult
        emoji="🌻"
        title="You grew a little plant!"
        score={score}
        total={STEPS.length}
        againLabel="Plant again"
        onAgain={restart}
        exitLabel="Back to Green Farm"
        onExit={onExit}
      >
        <p>{score === STEPS.length ? 'Amazing work, little gardener! You know what a seed needs.' : 'Lovely learning! Keep practising and caring for plants.'}</p>
        <p className="game-growth" role="img" aria-label="A seed growing into a plant">🌰 🌱 🌿 🌻</p>
      </GameResult>
    );
  }

  return (
    <QuizBoard
      noun="Step"
      index={stepIndex}
      total={STEPS.length}
      score={score}
      art={
        <>
          <span className="game-emoji" aria-hidden="true">{step.emoji}</span>
          <span className="game-sun" aria-hidden="true">☀️</span>
        </>
      }
      title={step.title}
      prompt={step.question}
      options={options}
      selected={selected ? [selected] : []}
      correct={[step.answer]}
      checked={checked}
      onChoose={setSelected}
      onCheck={checkAnswer}
      onNext={nextStep}
      nextLabel={stepIndex === STEPS.length - 1 ? 'Finish planting' : 'Next step'}
      feedbackTitle={selected === step.answer ? '🌟 Well done!' : `🌱 The answer is: ${step.answer}.`}
    >
      <p>{step.fact}</p>
    </QuizBoard>
  );
}
