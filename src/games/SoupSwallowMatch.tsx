
import { useMemo, useState } from 'react';
import {
  useGameSettings,
  type GameDifficulty,
} from '../settings/gameSettings';
import './SoupSwallowMatch.css';

type Section = 'soups' | 'swallows' | 'matching' | 'snacks';

type Question = {
  title: string;
  emoji: string;
  prompt: string;
  options: Record<GameDifficulty, string[]>;
  correct: Record<GameDifficulty, string[]>;
  multiSelectChallenge?: boolean;
  fact: string;
};

const QUESTION_BANK: Record<Section, Question[]> = {
  soups: [
    {
      title: 'Egusi Soup',
      emoji: '🥘',
      prompt: 'Which ingredient is used to make Egusi Soup?',
      options: {
        beginner: ['Ground egusi seeds', 'Sugar'],
        growing: ['Ground egusi seeds', 'Rice', 'Chocolate'],
        challenge: ['Ground egusi seeds', 'Pepper and seasoning', 'Palm oil', 'Sugar'],
      },
      correct: {
        beginner: ['Ground egusi seeds'],
        growing: ['Ground egusi seeds'],
        challenge: ['Ground egusi seeds', 'Pepper and seasoning', 'Palm oil'],
      },
      multiSelectChallenge: true,
      fact: 'Egusi comes from melon seeds. They are dried and ground before being used in the soup.',
    },
    {
      title: 'Efo Riro',
      emoji: '🥬',
      prompt: 'What is an important ingredient in Efo Riro?',
      options: {
        beginner: ['Leafy vegetables', 'Ice cream'],
        growing: ['Leafy vegetables', 'Pasta', 'Biscuits'],
        challenge: ['Leafy vegetables', 'Pepper and tomatoes', 'Onions', 'Sugar'],
      },
      correct: {
        beginner: ['Leafy vegetables'],
        growing: ['Leafy vegetables'],
        challenge: ['Leafy vegetables', 'Pepper and tomatoes', 'Onions'],
      },
      multiSelectChallenge: true,
      fact: 'Efo Riro is a vegetable-rich soup. Different families use different combinations of vegetables and other ingredients.',
    },
    {
      title: 'Okra Soup',
      emoji: '🍲',
      prompt: 'Which vegetable gives Okra Soup its name?',
      options: {
        beginner: ['Okra', 'Carrot cake'],
        growing: ['Okra', 'Cucumber', 'Apple'],
        challenge: ['Okra', 'Cocoa', 'Pineapple', 'Groundnuts'],
      },
      correct: {
        beginner: ['Okra'],
        growing: ['Okra'],
        challenge: ['Okra'],
      },
      fact: 'Okra becomes slippery when cooked. That texture helps give the soup its familiar feel.',
    },
    {
      title: 'Oha Soup',
      emoji: '🥣',
      prompt: 'Which leaf is used in Oha Soup?',
      options: {
        beginner: ['Oha leaves', 'Lettuce for salad'],
        growing: ['Oha leaves', 'Cabbage', 'Mint leaves'],
        challenge: ['Oha leaves', 'Basil leaves', 'Cabbage', 'Mint leaves'],
      },
      correct: {
        beginner: ['Oha leaves'],
        growing: ['Oha leaves'],
        challenge: ['Oha leaves'],
      },
      fact: 'Oha leaves are used in this traditional soup associated with southeastern Nigeria.',
    },
  ],

  swallows: [
    {
      title: 'Eba',
      emoji: '🟡',
      prompt: 'Which crop is used to make garri for Eba?',
      options: {
        beginner: ['Cassava', 'Maize'],
        growing: ['Cassava', 'Yam', 'Rice'],
        challenge: ['Cassava', 'Yam', 'Millet', 'Beans'],
      },
      correct: {
        beginner: ['Cassava'],
        growing: ['Cassava'],
        challenge: ['Cassava'],
      },
      fact: 'Garri is made from processed cassava. It is mixed with hot water to make Eba.',
    },
    {
      title: 'Amala',
      emoji: '🟤',
      prompt: 'What is commonly used to make yam flour Amala?',
      options: {
        beginner: ['Yam', 'Orange'],
        growing: ['Yam', 'Beans', 'Plantain leaves'],
        challenge: ['Yam', 'Rice', 'Groundnuts', 'Coconut'],
      },
      correct: {
        beginner: ['Yam'],
        growing: ['Yam'],
        challenge: ['Yam'],
      },
      fact: 'Amala is commonly made using yam flour. Other versions can be made with cassava or plantain flour.',
    },
    {
      title: 'Pounded Yam',
      emoji: '🥣',
      prompt: 'Which food is pounded to make Pounded Yam?',
      options: {
        beginner: ['Yam', 'Watermelon'],
        growing: ['Yam', 'Cassava', 'Rice'],
        challenge: ['Yam', 'Maize', 'Millet', 'Cocoyam'],
      },
      correct: {
        beginner: ['Yam'],
        growing: ['Yam'],
        challenge: ['Yam'],
      },
      fact: 'Boiled yam is pounded until it becomes smooth and stretchy.',
    },
    {
      title: 'Fufu',
      emoji: '⚪',
      prompt: 'Which crop is commonly used to make Nigerian cassava fufu?',
      options: {
        beginner: ['Cassava', 'Pineapple'],
        growing: ['Cassava', 'Carrot', 'Groundnut'],
        challenge: ['Cassava', 'Orange', 'Cucumber', 'Cocoa'],
      },
      correct: {
        beginner: ['Cassava'],
        growing: ['Cassava'],
        challenge: ['Cassava'],
      },
      fact: 'Cassava is processed and fermented in some traditional methods before being prepared as fufu.',
    },
  ],

  matching: [
    {
      title: 'Egusi Soup',
      emoji: '🥘',
      prompt: 'Choose a swallow people commonly enjoy with Egusi Soup.',
      options: {
        beginner: ['Eba', 'Pancakes'],
        growing: ['Eba', 'Bread', 'Biscuits'],
        challenge: ['Eba', 'Pounded yam', 'Cake', 'Popcorn'],
      },
      correct: {
        beginner: ['Eba'],
        growing: ['Eba'],
        challenge: ['Eba', 'Pounded yam'],
      },
      fact: 'Egusi Soup is enjoyed with different swallows, including Eba and pounded yam.',
    },
    {
      title: 'Efo Riro',
      emoji: '🥬',
      prompt: 'Which swallow is commonly enjoyed with Efo Riro?',
      options: {
        beginner: ['Amala', 'Doughnut'],
        growing: ['Amala', 'Cereal', 'Cake'],
        challenge: ['Amala', 'Eba', 'Pancakes', 'Ice cream'],
      },
      correct: {
        beginner: ['Amala'],
        growing: ['Amala'],
        challenge: ['Amala', 'Eba'],
      },
      fact: 'Efo Riro can be enjoyed with Amala, Eba and other swallows.',
    },
    {
      title: 'Okra Soup',
      emoji: '🍲',
      prompt: 'Choose a swallow that can go with Okra Soup.',
      options: {
        beginner: ['Pounded yam', 'Chocolate'],
        growing: ['Pounded yam', 'Popcorn', 'Biscuits'],
        challenge: ['Pounded yam', 'Eba', 'Ice cream', 'Doughnut'],
      },
      correct: {
        beginner: ['Pounded yam'],
        growing: ['Pounded yam'],
        challenge: ['Pounded yam', 'Eba'],
      },
      fact: 'Okra Soup is enjoyed with different swallows, including pounded yam and Eba.',
    },
    {
      title: 'Oha Soup',
      emoji: '🥣',
      prompt: 'Which swallow can people enjoy with Oha Soup?',
      options: {
        beginner: ['Fufu', 'Toast'],
        growing: ['Fufu', 'Cake', 'Cereal'],
        challenge: ['Fufu', 'Pounded yam', 'Biscuits', 'Popcorn'],
      },
      correct: {
        beginner: ['Fufu'],
        growing: ['Fufu'],
        challenge: ['Fufu', 'Pounded yam'],
      },
      fact: 'Oha Soup is enjoyed with different swallows. Food traditions can vary between families.',
    },
  ],

  snacks: [
    {
      title: 'Puff-Puff',
      emoji: '🍩',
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
      prompt: 'Which ingredient is commonly used to make Chin Chin?',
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
      prompt: 'Which snack is usually firm and crunchy outside, with a dense inside?',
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
      title: 'Kokoro',
      emoji: '🌽',
      prompt: 'Which crop is used to make Kokoro?',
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
  ],
};

const SECTION_INFO: Record<
  Section,
  { label: string; emoji: string; description: string }
> = {
  soups: {
    label: 'Explore Soups',
    emoji: '🥘',
    description: 'Discover Nigerian soups and their ingredients.',
  },
  swallows: {
    label: 'Explore Swallows',
    emoji: '🟡',
    description: 'Discover swallows and the crops used to make them.',
  },
  matching: {
    label: 'Match Them',
    emoji: '🍽️',
    description: 'Match soups with swallows people commonly enjoy.',
  },
  snacks: {
    label: 'Snacks & Bakery',
    emoji: '🥟',
    description: 'Discover Nigerian snacks, bakery treats and their ingredients.',
  },
};

interface SoupSwallowMatchProps {
  onExit: () => void;
}

export default function SoupSwallowMatch({
  onExit,
}: SoupSwallowMatchProps) {
  const difficulty = useGameSettings((state) => state.difficulty);

  const [section, setSection] = useState<Section>('soups');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [checked, setChecked] = useState(false);
  const [finished, setFinished] = useState(false);

  const questions = useMemo(
    () => QUESTION_BANK[section],
    [section]
  );

  const question = questions[questionIndex];
  const options = question.options[difficulty];
  const correctAnswers = question.correct[difficulty];

  const multiSelect =
    difficulty === 'challenge' &&
    question.multiSelectChallenge === true;

  const isCorrect = () => {
    if (multiSelect) {
      return (
        selected.length === correctAnswers.length &&
        selected.every((answer) => correctAnswers.includes(answer))
      );
    }

    return (
      selected.length === 1 &&
      correctAnswers.includes(selected[0])
    );
  };

  function changeSection(nextSection: Section) {
    setSection(nextSection);
    setQuestionIndex(0);
    setSelected([]);
    setScore(0);
    setChecked(false);
    setFinished(false);
  }

  function toggleOption(option: string) {
    if (checked) return;

    if (!multiSelect) {
      setSelected([option]);
      return;
    }

    setSelected((previous) =>
      previous.includes(option)
        ? previous.filter((item) => item !== option)
        : [...previous, option]
    );
  }

  function checkAnswer() {
    if (selected.length === 0 || checked) return;

    if (isCorrect()) {
      setScore((previous) => previous + 1);
    }

    setChecked(true);
  }

  function nextQuestion() {
    if (questionIndex === questions.length - 1) {
      setFinished(true);
      return;
    }

    setQuestionIndex((previous) => previous + 1);
    setSelected([]);
    setChecked(false);
  }

  function restartSection() {
    setQuestionIndex(0);
    setSelected([]);
    setScore(0);
    setChecked(false);
    setFinished(false);
  }

  const sectionInfo = SECTION_INFO[section];

  if (finished) {
    return (
      <div className="soup-game">
        <div className="soup-header">
          <button className="soup-back" onClick={onExit}>
            ← Exit Game
          </button>
          <strong>⭐ {score}</strong>
        </div>

        <div className="soup-result">
          <span className="soup-big-emoji">
            {score === questions.length ? '🏆' : '🍲'}
          </span>

          <h1>{sectionInfo.label} Complete!</h1>

          <div className="soup-score">
            {score} / {questions.length}
          </div>

          <p>
            {score === questions.length
              ? 'Fantastic! You got every question right!'
              : 'Well done! Every question helps you learn more about Nigerian food.'}
          </p>

          <button className="soup-primary" onClick={restartSection}>
            Play This Section Again ↻
          </button>

          <button
            className="soup-secondary"
            onClick={() => changeSection('soups')}
          >
            Explore All Sections
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="soup-game">
      <div className="soup-header">
        <button className="soup-back" onClick={onExit}>
          ← Exit Game
        </button>

        <span>
          QUESTION {questionIndex + 1} / {questions.length}
        </span>

        <strong>⭐ {score}</strong>
      </div>

      <div className="soup-section-tabs">
        {(Object.keys(SECTION_INFO) as Section[]).map((item) => (
          <button
            key={item}
            className={
              section === item
                ? 'soup-tab soup-tab-active'
                : 'soup-tab'
            }
            onClick={() => changeSection(item)}
          >
            {SECTION_INFO[item].emoji} {SECTION_INFO[item].label}
          </button>
        ))}
      </div>

      <div className="soup-progress">
        <div
          style={{
            width: `${((questionIndex + 1) / questions.length) * 100}%`,
          }}
        />
      </div>

      <div className="soup-content">
        <span className="soup-big-emoji">{question.emoji}</span>

        <p className="soup-label">
          {sectionInfo.label.toUpperCase()}
        </p>

        <h1>{question.title}</h1>

        <p className="soup-instruction">{question.prompt}</p>

        <p className="soup-select-hint">
          {multiSelect
            ? 'Select all the correct answers.'
            : 'Choose the best answer.'}
        </p>

        <div className="soup-options">
          {options.map((option) => {
            const isSelected = selected.includes(option);
            const isCorrectOption = correctAnswers.includes(option);

            let className = 'soup-option';

            if (isSelected) className += ' soup-selected';

            if (checked && isCorrectOption) {
              className += ' soup-correct';
            }

            if (checked && isSelected && !isCorrectOption) {
              className += ' soup-incorrect';
            }

            return (
              <button
                key={option}
                className={className}
                onClick={() => toggleOption(option)}
                disabled={checked}
              >
                {option}
                {checked && isCorrectOption ? ' ✓' : ''}
                {checked && isSelected && !isCorrectOption ? ' ✕' : ''}
              </button>
            );
          })}
        </div>

        {checked && (
          <div className="soup-fact">
            <strong>
              {isCorrect() ? '🎉 Well done!' : '🌟 Keep learning!'}
            </strong>
            <p>{question.fact}</p>
          </div>
        )}

        {!checked ? (
          <button
            className="soup-primary"
            onClick={checkAnswer}
            disabled={selected.length === 0}
          >
            Check Answer
          </button>
        ) : (
          <button className="soup-primary" onClick={nextQuestion}>
            {questionIndex === questions.length - 1
              ? 'See My Results →'
              : 'Next Question →'}
          </button>
        )}
      </div>
    </div>
  );
}
