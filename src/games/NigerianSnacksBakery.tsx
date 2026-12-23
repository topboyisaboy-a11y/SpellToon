import { useState } from 'react';
import {
  useGameSettings,
  type GameDifficulty,
} from '../settings/gameSettings';
import { GameResult, QuizBoard } from './GameKit';

type SnackQuestion = {
  title: string;
  emoji: string;
  image?: string;
  prompt: string;
  options: Record<GameDifficulty, string[]>;
  correct: Record<GameDifficulty, string[]>;
  fact: string;
  multiSelectChallenge?: boolean;
};

const QUESTIONS: SnackQuestion[] = [
  {
    title: 'Puff-Puff',
    emoji: '🍩',
    image: '/assets/market-square/snacks/puff-puff.png',
    prompt: 'Which ingredient helps puff-puff dough rise?',
    options: {
      beginner: ['Yeast', 'Pepper'],
      growing: ['Yeast', 'Rice', 'Salt'],
      challenge: ['Yeast', 'Flour', 'Sugar', 'Ground pepper'],
    },
    correct: {
      beginner: ['Yeast'],
      growing: ['Yeast'],
      challenge: ['Yeast', 'Flour', 'Sugar'],
    },
    multiSelectChallenge: true,
    fact: 'Puff-puff is made from a soft dough. Yeast helps the dough rise and become fluffy before it is cooked.',
  },
  {
    title: 'Chin Chin',
    emoji: '🥨',
    image: '/assets/market-square/snacks/chin-chin.png',
    prompt: 'Which ingredients are commonly used to make chin chin?',
    options: {
      beginner: ['Flour', 'Fish'],
      growing: ['Flour', 'Cassava leaves', 'Tomatoes'],
      challenge: ['Flour', 'Sugar', 'Butter or margarine', 'Fresh fish'],
    },
    correct: {
      beginner: ['Flour'],
      growing: ['Flour'],
      challenge: ['Flour', 'Sugar', 'Butter or margarine'],
    },
    multiSelectChallenge: true,
    fact: 'Chin chin is a crunchy Nigerian snack made from dough, cut into small pieces and cooked until crisp.',
  },
  {
    title: 'Meat Pie',
    emoji: '🥟',
    image: '/assets/market-square/snacks/meat-pie.png',
    prompt: 'What can you find inside a Nigerian meat pie?',
    options: {
      beginner: ['Meat', 'Ice cream'],
      growing: ['Meat', 'Chocolate', 'Watermelon'],
      challenge: ['Minced meat', 'Potatoes', 'Carrots', 'Candy'],
    },
    correct: {
      beginner: ['Meat'],
      growing: ['Meat'],
      challenge: ['Minced meat', 'Potatoes', 'Carrots'],
    },
    multiSelectChallenge: true,
    fact: 'Nigerian meat pie has a pastry outside and a savoury filling that often includes minced meat, potatoes and carrots.',
  },
  {
    title: 'Egg Roll',
    emoji: '🥚',
    prompt: 'What is wrapped inside the dough of a Nigerian egg roll?',
    options: {
      beginner: ['A boiled egg', 'A banana'],
      growing: ['A boiled egg', 'A piece of fish', 'A mango'],
      challenge: ['A boiled egg', 'A boiled potato', 'A groundnut', 'A tomato'],
    },
    correct: {
      beginner: ['A boiled egg'],
      growing: ['A boiled egg'],
      challenge: ['A boiled egg'],
    },
    fact: 'An egg roll is made by wrapping dough around a boiled egg before cooking it.',
  },
  {
    title: 'Buns',
    emoji: '🟠',
    image: '/assets/market-square/snacks/sweet-buns.png',
    prompt: 'Which snack is usually firm outside and dense inside?',
    options: {
      beginner: ['Buns', 'Pap'],
      growing: ['Buns', 'Yoghurt', 'Soup'],
      challenge: ['Buns', 'Pounded yam', 'Kunu', 'Eba'],
    },
    correct: {
      beginner: ['Buns'],
      growing: ['Buns'],
      challenge: ['Buns'],
    },
    fact: 'Nigerian buns are small fried dough snacks. They are usually denser than fluffy puff-puff.',
  },
  {
    title: 'Fish Roll',
    emoji: '🐟',
    image: '/assets/market-square/snacks/fish-roll.png',
    prompt: 'What is commonly used as the filling in a Nigerian fish roll?',
    options: {
      beginner: ['Fish', 'Banana'],
      growing: ['Fish', 'Chocolate', 'Groundnut'],
      challenge: ['Seasoned fish', 'Sugar cubes', 'Orange slices', 'Coconut water'],
    },
    correct: {
      beginner: ['Fish'],
      growing: ['Fish'],
      challenge: ['Seasoned fish'],
    },
    fact: 'Fish roll is a pastry snack with a fish filling. Recipes and seasonings can vary.',
  },
  {
    title: 'Sausage Roll',
    emoji: '🌭',
    image: '/assets/market-square/snacks/sausage-roll.png',
    prompt: 'What is usually wrapped inside a Nigerian sausage roll?',
    options: {
      beginner: ['Sausage', 'Banana'],
      growing: ['Sausage', 'Fish', 'Pineapple'],
      challenge: ['Sausage meat', 'Boiled yam', 'Coconut', 'Tomato'],
    },
    correct: {
      beginner: ['Sausage'],
      growing: ['Sausage'],
      challenge: ['Sausage meat'],
    },
    fact: 'A sausage roll is a savoury pastry with seasoned sausage filling wrapped in pastry and baked.',
  },
  {
    title: 'Kokoro',
    emoji: '🌽',
    prompt: 'Which crop is used to make kokoro?',
    options: {
      beginner: ['Maize', 'Yam'],
      growing: ['Maize', 'Rice', 'Cassava'],
      challenge: ['Maize', 'Coconut', 'Beans', 'Potato'],
    },
    correct: {
      beginner: ['Maize'],
      growing: ['Maize'],
      challenge: ['Maize'],
    },
    fact: 'Kokoro is a crunchy traditional snack made mainly from maize and is especially associated with southwestern Nigeria.',
  },
  {
    title: 'Plantain Chips',
    emoji: '🍌',
    prompt: 'Which fruit is sliced to make plantain chips?',
    options: {
      beginner: ['Plantain', 'Orange'],
      growing: ['Plantain', 'Pineapple', 'Pawpaw'],
      challenge: ['Plantain', 'Cassava', 'Yam', 'Cucumber'],
    },
    correct: {
      beginner: ['Plantain'],
      growing: ['Plantain'],
      challenge: ['Plantain'],
    },
    fact: 'Plantain chips are made by slicing plantains and cooking the slices until crisp. They can be sweet or savoury.',
  },
];

interface NigerianSnacksBakeryProps {
  onExit: () => void;
}

export default function NigerianSnacksBakery({
  onExit,
}: NigerianSnacksBakeryProps) {
  const difficulty = useGameSettings((state) => state.difficulty);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const question = QUESTIONS[questionIndex];
  const options = question.options[difficulty];
  const correctAnswers = question.correct[difficulty];
  const multiSelect =
    difficulty === 'challenge' && question.multiSelectChallenge === true;

  function isCorrect() {
    return (
      selected.length === correctAnswers.length &&
      selected.every((answer) => correctAnswers.includes(answer))
    );
  }

  function chooseOption(option: string) {
    if (checked) return;
    if (!multiSelect) {
      setSelected([option]);
      return;
    }
    setSelected((previous) =>
      previous.includes(option)
        ? previous.filter((item) => item !== option)
        : [...previous, option],
    );
  }

  function checkAnswer() {
    if (selected.length === 0 || checked) return;
    if (isCorrect()) setScore((previous) => previous + 1);
    setChecked(true);
  }

  function nextQuestion() {
    if (questionIndex === QUESTIONS.length - 1) {
      setFinished(true);
      return;
    }
    setQuestionIndex((previous) => previous + 1);
    setSelected([]);
    setChecked(false);
  }

  function restart() {
    setQuestionIndex(0);
    setSelected([]);
    setChecked(false);
    setScore(0);
    setFinished(false);
  }

  if (finished) {
    return (
      <GameResult
        emoji={score === QUESTIONS.length ? '🏆' : '🥟'}
        title="Bakery adventure complete!"
        score={score}
        total={QUESTIONS.length}
        againLabel="Play again"
        onAgain={restart}
        exitLabel="Back to Market Square"
        onExit={onExit}
      >
        <p>{score === QUESTIONS.length ? 'Fantastic! You know your Nigerian snacks!' : 'Well done! You discovered more about Nigerian snacks and bakery treats.'}</p>
      </GameResult>
    );
  }

  return (
    <QuizBoard
      noun="Question"
      index={questionIndex}
      total={QUESTIONS.length}
      score={score}
      art={
        question.image ? (
          <img src={question.image} alt={question.title} />
        ) : (
          <span className="game-emoji" aria-hidden="true">{question.emoji}</span>
        )
      }
      title={question.title}
      prompt={question.prompt}
      hint={multiSelect ? 'Select all the correct answers.' : 'Choose the best answer.'}
      options={options}
      selected={selected}
      correct={correctAnswers}
      checked={checked}
      onChoose={chooseOption}
      onCheck={checkAnswer}
      onNext={nextQuestion}
      nextLabel={questionIndex === QUESTIONS.length - 1 ? 'See my results' : 'Next question'}
      feedbackTitle={isCorrect() ? '🎉 Well done!' : '🌟 Keep learning!'}
    >
      <p>{question.fact}</p>
    </QuizBoard>
  );
}
