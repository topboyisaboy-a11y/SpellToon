import { useEffect, useRef, useState } from 'react';
import {
  useGameSettings,
  type GameDifficulty,
} from '../settings/gameSettings';
import './SoupSwallowMatch.css';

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
  const questionRef = useRef<HTMLDivElement | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    questionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [questionIndex]);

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

  return (
    <div className="soup-game snack-game">
      <div className="soup-header">
        <button className="soup-back" onClick={onExit}>← Back to Market Square</button>
        <strong>⭐ {score}</strong>
      </div>

      {finished ? (
        <div className="soup-result">
          <span className="soup-big-emoji">{score === QUESTIONS.length ? '🏆' : '🥟'}</span>
          <h1>Bakery Adventure Complete!</h1>
          <div className="soup-score">{score} / {QUESTIONS.length}</div>
          <p>
            {score === QUESTIONS.length
              ? 'Fantastic! You know your Nigerian snacks!'
              : 'Well done! You discovered more about Nigerian snacks and bakery treats.'}
          </p>
          <button className="soup-primary" onClick={restart}>Play Again ↻</button>
          <button className="soup-secondary" onClick={onExit}>Return to Market Square</button>
        </div>
      ) : (
        <>
          <div className="soup-header">
            <span>QUESTION {questionIndex + 1} / {QUESTIONS.length}</span>
            <strong>⭐ {score}</strong>
          </div>
          <div className="soup-progress">
            <div style={{ width: `${((questionIndex + 1) / QUESTIONS.length) * 100}%` }} />
          </div>
          <div key={questionIndex} className="soup-content snack-content question-enter" ref={questionRef}>
            {question.image ? (
              <div className="snack-image-frame">
                <img
                  className="snack-question-image"
                  src={question.image}
                  alt={question.title}
                />
              </div>
            ) : (
              <span className="soup-big-emoji">{question.emoji}</span>
            )}
            <p className="soup-label">NIGERIAN SNACKS & BAKERY</p>
            <h1>{question.title}</h1>
            <p className="soup-instruction">{question.prompt}</p>
            <p className="soup-select-hint">
              {multiSelect ? 'Select all the correct answers.' : 'Choose the best answer.'}
            </p>
            <div className="soup-options">
              {options.map((option) => {
                const isSelected = selected.includes(option);
                const isCorrectOption = correctAnswers.includes(option);
                let className = 'soup-option';
                if (isSelected) className += ' soup-selected';
                if (checked && isCorrectOption) className += ' soup-correct';
                if (checked && isSelected && !isCorrectOption) className += ' soup-incorrect';
                return (
                  <button key={option} className={className} onClick={() => chooseOption(option)} disabled={checked}>
                    {option}
                    {checked && isCorrectOption ? ' ✓' : ''}
                    {checked && isSelected && !isCorrectOption ? ' ✕' : ''}
                  </button>
                );
              })}
            </div>
            {checked && (
              <div className="soup-fact">
                <strong>{isCorrect() ? '🎉 Well done!' : '🌟 Keep learning!'}</strong>
                <p>{question.fact}</p>
              </div>
            )}

          </div>
          {!finished && (
            <div className="snack-question-navigation">
              <button className="soup-primary soup-check-button" onClick={checkAnswer} disabled={selected.length === 0 || checked}>
                {checked ? 'Answer Checked ✓' : 'Check Answer'}
              </button>
              <button className="soup-primary soup-next-button" onClick={nextQuestion} disabled={!checked}>
                {questionIndex === QUESTIONS.length - 1 ? 'See My Results →' : 'Next Question →'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
