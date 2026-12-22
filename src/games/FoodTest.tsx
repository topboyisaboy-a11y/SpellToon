
import { useState } from 'react';
import './FoodTest.css';

type Question = {
  question: string;
  options: string[];
  correct: string[];
  multiple?: boolean;
  explanation: string;
};

type Level = 'Ages 3–4' | 'Ages 5–6' | 'Age 7';

const questions: Record<Level, Question[]> = {
  'Ages 3–4': [
    {
      question: 'Which crop is used to make pap?',
      options: ['Maize 🌽', 'Yam 🍠', 'Orange 🍊'],
      correct: ['Maize 🌽'],
      explanation: 'Pap is commonly made from fermented maize.',
    },
    {
      question: 'Which food is made from cassava?',
      options: ['Garri', 'Moi Moi', 'Masa'],
      correct: ['Garri'],
      explanation: 'Cassava is processed to make garri.',
    },
    {
      question: 'Which of these is a fish?',
      options: ['Catfish 🐟', 'Goat 🐐', 'Chicken 🐔'],
      correct: ['Catfish 🐟'],
      explanation: 'Catfish is a type of fish.',
    },
    {
      question: 'Which food is made from beans?',
      options: ['Akara', 'Eba', 'Pounded yam'],
      correct: ['Akara'],
      explanation: 'Akara is made from blended beans.',
    },
    {
      question: 'Which one is a swallow?',
      options: ['Eba', 'Watermelon', 'Egg'],
      correct: ['Eba'],
      explanation: 'Eba is a popular Nigerian swallow made from garri.',
    },
  ],

  'Ages 5–6': [
    {
      question: 'What is the main crop used to make garri?',
      options: ['Cassava', 'Maize', 'Rice', 'Beans'],
      correct: ['Cassava'],
      explanation: 'Garri is made by processing cassava.',
    },
    {
      question: 'Which ingredient is used to make Egusi soup?',
      options: ['Melon seeds', 'Cocoa beans', 'Rice grains', 'Ground coffee'],
      correct: ['Melon seeds'],
      explanation: 'Egusi seeds are ground and used to prepare egusi soup.',
    },
    {
      question: 'Which of these is a traditional swallow?',
      options: ['Amala', 'Akara', 'Moi Moi', 'Masa'],
      correct: ['Amala'],
      explanation: 'Amala is a swallow commonly made from yam flour.',
    },
    {
      question: 'What is masa commonly made from?',
      options: ['Rice', 'Cassava', 'Plantain', 'Groundnut'],
      correct: ['Rice'],
      explanation: 'Masa is commonly made from fermented rice batter.',
    },
    {
      question: 'Which food is made from Bambara groundnut?',
      options: ['Okpa', 'Eba', 'Pap', 'Ogbono'],
      correct: ['Okpa'],
      explanation: 'Okpa is made from Bambara groundnut flour.',
    },
  ],

  'Age 7': [
    {
      question: 'Which one is NOT a typical ingredient in Efo Riro?',
      options: ['Spinach or other leafy vegetables', 'Pepper', 'Palm oil', 'Chocolate'],
      correct: ['Chocolate'],
      explanation: 'Efo Riro commonly includes leafy vegetables, pepper and palm oil. Recipes vary between families.',
    },
    {
      question: 'Select the ingredients commonly used to prepare Egusi soup.',
      options: [
        'Ground egusi seeds',
        'Pepper and onion',
        'Leafy vegetables',
        'Sugar',
      ],
      correct: [
        'Ground egusi seeds',
        'Pepper and onion',
        'Leafy vegetables',
      ],
      multiple: true,
      explanation: 'Egusi soup commonly uses ground egusi, pepper, vegetables and other ingredients. Recipes vary.',
    },
    {
      question: 'Which sequence best describes how garri is made?',
      options: [
        'Cassava → Grating → Fermenting → Pressing → Roasting',
        'Yam → Boiling → Frying → Drying',
        'Rice → Grinding → Freezing → Roasting',
        'Beans → Soaking → Baking → Chilling',
      ],
      correct: [
        'Cassava → Grating → Fermenting → Pressing → Roasting',
      ],
      explanation: 'Garri is produced by processing cassava through several steps, including grating, fermentation, pressing and roasting.',
    },
    {
      question: 'Which of these is a northern Nigerian food or drink?',
      options: ['Kunun Zaki', 'Efo Riro', 'Edikang Ikong', 'Oha soup'],
      correct: ['Kunun Zaki'],
      explanation: 'Kunun Zaki is a traditional drink popular in northern Nigeria, often made with millet or sorghum.',
    },
    {
      question: 'Which food is commonly made from yam flour?',
      options: ['Amala', 'Eba', 'Pap', 'Akara'],
      correct: ['Amala'],
      explanation: 'Amala is commonly prepared using yam flour, although other varieties exist.',
    },
  ],
};

interface FoodTestProps {
  onExit: () => void;
}

export default function FoodTest({ onExit }: FoodTestProps) {
  const [level, setLevel] = useState<Level | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [finished, setFinished] = useState(false);

  const currentQuestions = level ? questions[level] : [];
  const currentQuestion = currentQuestions[questionIndex];

  function chooseLevel(nextLevel: Level) {
    setLevel(nextLevel);
    setQuestionIndex(0);
    setSelected([]);
    setScore(0);
    setSubmitted(false);
    setFinished(false);
  }

  function toggleAnswer(answer: string) {
    if (submitted || !currentQuestion) return;

    if (currentQuestion.multiple) {
      setSelected((previous) =>
        previous.includes(answer)
          ? previous.filter((item) => item !== answer)
          : [...previous, answer],
      );
    } else {
      setSelected([answer]);
    }
  }

  function checkAnswer() {
    if (!currentQuestion || selected.length === 0 || submitted) return;

    const correct =
      selected.length === currentQuestion.correct.length &&
      currentQuestion.correct.every((answer) => selected.includes(answer));

    if (correct) {
      setScore((previous) => previous + 1);
    }

    setSubmitted(true);
  }

  function nextQuestion() {
    if (questionIndex === currentQuestions.length - 1) {
      setFinished(true);
      return;
    }

    setQuestionIndex((previous) => previous + 1);
    setSelected([]);
    setSubmitted(false);
  }

  function restart() {
    if (level) chooseLevel(level);
  }

  if (!level) {
    return (
      <div className="food-test">
        <button className="food-test-back" onClick={onExit}>
          ← Back to Market Square
        </button>

        <div className="food-test-intro">
          <span className="food-test-icon">🍲</span>
          <h1>The Big Nigerian Food Test</h1>
          <p>
            Let's see how much you know about Nigerian foods, soups,
            swallows, ingredients and traditional meals!
          </p>

          <h2>Choose your age level</h2>

          <div className="food-levels">
            {(['Ages 3–4', 'Ages 5–6', 'Age 7'] as Level[]).map(
              (item) => (
                <button
                  key={item}
                  className="food-level-button"
                  onClick={() => chooseLevel(item)}
                >
                  <span>🎯</span>
                  {item}
                  <small>5 questions</small>
                </button>
              ),
            )}
          </div>
        </div>
      </div>
    );
  }

  if (finished) {
    const percentage = Math.round(
      (score / currentQuestions.length) * 100,
    );

    return (
      <div className="food-test">
        <div className="food-test-result">
          <span className="food-test-icon">
            {percentage >= 80 ? '🏆' : percentage >= 40 ? '🌟' : '👏'}
          </span>

          <h1>Food Test Complete!</h1>
          <p>Great job exploring Nigerian food!</p>

          <div className="food-score">
            <strong>{score}/{currentQuestions.length}</strong>
            <span>{percentage}% correct</span>
          </div>

          <p>
            {percentage === 100
              ? 'Amazing! You got every question right!'
              : percentage >= 60
                ? 'Well done! You are learning so much.'
                : 'Good effort! Keep practising and you will get better.'}
          </p>

          <div className="food-result-actions">
            <button onClick={restart}>Try Again ↻</button>
            <button onClick={onExit}>Return to Market Square</button>
          </div>
        </div>
      </div>
    );
  }

  const isCorrect =
    selected.length === currentQuestion.correct.length &&
    currentQuestion.correct.every((answer) => selected.includes(answer));

  return (
    <div className="food-test">
      <div className="food-test-topbar">
        <button className="food-test-back" onClick={onExit}>
          ← Exit Test
        </button>
        <span>{level}</span>
        <strong>⭐ {score}</strong>
      </div>

      <div className="food-progress">
        <div
          style={{
            width: `${((questionIndex + 1) / currentQuestions.length) * 100}%`,
          }}
        />
      </div>

      <div className="food-question">
        <span className="food-question-count">
          QUESTION {questionIndex + 1} OF {currentQuestions.length}
        </span>

        <h1>{currentQuestion.question}</h1>

        {currentQuestion.multiple && (
          <p className="food-hint">You can select more than one answer.</p>
        )}

        <div className="food-options">
          {currentQuestion.options.map((option) => {
            const isSelected = selected.includes(option);
            const isAnswer = currentQuestion.correct.includes(option);

            let className = 'food-option';

            if (isSelected) className += ' selected';
            if (submitted && isAnswer) className += ' correct';
            if (submitted && isSelected && !isAnswer) {
              className += ' incorrect';
            }

            return (
              <button
                key={option}
                className={className}
                onClick={() => toggleAnswer(option)}
                disabled={submitted}
              >
                <span>{isSelected ? '✓' : '○'}</span>
                {option}
              </button>
            );
          })}
        </div>

        {submitted && (
          <div
            className={`food-feedback ${isCorrect ? 'feedback-correct' : 'feedback-incorrect'}`}
          >
            <strong>
              {isCorrect ? '🎉 Correct answer!' : '💡 Not quite!'}
            </strong>
            <p>{currentQuestion.explanation}</p>
          </div>
        )}

        {!submitted ? (
          <button
            className="food-main-button"
            onClick={checkAnswer}
            disabled={selected.length === 0}
          >
            Check Answer
          </button>
        ) : (
          <button className="food-main-button" onClick={nextQuestion}>
            {questionIndex === currentQuestions.length - 1
              ? 'See My Results →'
              : 'Next Question →'}
          </button>
        )}
      </div>
    </div>
  );
}
