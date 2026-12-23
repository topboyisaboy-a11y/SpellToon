import { useState } from 'react';
import { useGameSettings, type GameDifficulty } from '../settings/gameSettings';
import { GameResult, QuizBoard } from './GameKit';

type Question = {
  question: string;
  options: string[];
  correct: string[];
  multiple?: boolean;
  explanation: string;
  image?: string;
  imageAlt?: string;
};

const questions: Record<GameDifficulty, Question[]> = {
  beginner: [
    {
      question: 'Which crop is used to make pap?',
      options: ['Maize 🌽', 'Yam 🍠', 'Orange 🍊'],
      correct: ['Maize 🌽'],
      explanation: 'Pap is commonly made from fermented maize.',
      image: '/assets/market-square/ingredients/crops-and-staples/maize-kernels.png',
      imageAlt: 'Maize kernels',
    },
    {
      question: 'Which of these is a fish?',
      options: ['Catfish 🐟', 'Goat 🐐', 'Chicken 🐔'],
      correct: ['Catfish 🐟'],
      explanation: 'Catfish is one kind of fish eaten in Nigeria.',
      image: '/assets/market-square/food/protein/whole-fish.png',
      imageAlt: 'Whole fish',
    },
    {
      question: 'Which food is made from beans?',
      options: ['Akara', 'Eba', 'Pounded yam'],
      correct: ['Akara'],
      explanation: 'Akara is made from blended beans, then fried.',
      image: '/assets/market-square/ingredients/crops-and-staples/beans-bowl.png',
      imageAlt: 'Beans',
    },
    {
      question: 'Which one is a swallow?',
      options: ['Eba', 'Watermelon', 'Egg'],
      correct: ['Eba'],
      explanation: 'Eba is a popular Nigerian swallow made from garri.',
      image: '/assets/market-square/food/soups-and-meals/swallow-white-plate.png',
      imageAlt: 'A serving of swallow',
    },
    {
      question: 'Which ingredient gives many Nigerian stews their red colour?',
      options: ['Tomatoes 🍅', 'Milk 🥛', 'Banana 🍌'],
      correct: ['Tomatoes 🍅'],
      explanation: 'Tomatoes are commonly used in Nigerian stews, along with other ingredients.',
      image: '/assets/market-square/ingredients/vegetables-and-spices/tomatoes.png',
      imageAlt: 'Fresh tomatoes',
    },
  ],
  growing: [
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
      image: '/assets/market-square/food/soups-and-meals/leafy-soup-bowl.png',
      imageAlt: 'A bowl of Nigerian soup',
    },
    {
      question: 'What is masa commonly made from?',
      options: ['Rice', 'Cassava', 'Plantain', 'Groundnut'],
      correct: ['Rice'],
      explanation: 'Masa is commonly made from fermented rice batter.',
      image: '/assets/market-square/ingredients/crops-and-staples/rice-sack.png',
      imageAlt: 'Rice',
    },
    {
      question: 'Which food is made from Bambara groundnut?',
      options: ['Okpa', 'Eba', 'Pap', 'Ogbono'],
      correct: ['Okpa'],
      explanation: 'Okpa is made from Bambara groundnut flour.',
    },
    {
      question: 'Which ingredient is commonly used in tomato stew?',
      options: ['Tomatoes and peppers', 'Bananas and milk', 'Rice and coconut'],
      correct: ['Tomatoes and peppers'],
      explanation: 'Tomatoes and peppers are commonly blended for Nigerian tomato stew. Recipes vary.',
      image: '/assets/market-square/food/soups-and-meals/tomato-meat-stew.png',
      imageAlt: 'Tomato and meat stew',
    },
  ],
  challenge: [
    {
      question: 'Which one is NOT a typical ingredient in Efo Riro?',
      options: ['Leafy vegetables', 'Pepper', 'Palm oil', 'Chocolate'],
      correct: ['Chocolate'],
      explanation: 'Efo Riro commonly includes leafy vegetables, pepper and palm oil. Recipes vary between families.',
      image: '/assets/market-square/food/soups-and-meals/leafy-soup-bowl.png',
      imageAlt: 'A bowl of leafy Nigerian soup',
    },
    {
      question: 'Select the ingredients commonly used to prepare Egusi soup.',
      options: ['Ground egusi seeds', 'Pepper and onion', 'Leafy vegetables', 'Sugar'],
      correct: ['Ground egusi seeds', 'Pepper and onion', 'Leafy vegetables'],
      multiple: true,
      explanation: 'Egusi soup commonly uses ground egusi, pepper, vegetables and other ingredients. Recipes vary.',
      image: '/assets/market-square/food/soups-and-meals/soup-greens-bowl.png',
      imageAlt: 'A bowl of Nigerian soup with greens',
    },
    {
      question: 'Which sequence best describes how garri is made?',
      options: [
        'Cassava → Grating → Fermenting → Pressing → Roasting',
        'Yam → Boiling → Frying → Drying',
        'Rice → Grinding → Freezing → Roasting',
        'Beans → Soaking → Baking → Chilling',
      ],
      correct: ['Cassava → Grating → Fermenting → Pressing → Roasting'],
      explanation: 'Garri is produced by processing cassava through several steps, including grating, fermentation, pressing and roasting.',
    },
    {
      question: 'Which of these is a traditional drink popular in northern Nigeria?',
      options: ['Kunun Zaki', 'Efo Riro', 'Edikang Ikong', 'Oha soup'],
      correct: ['Kunun Zaki'],
      explanation: 'Kunun Zaki is often made with millet or sorghum. Recipes vary.',
    },
    {
      question: 'Which food is commonly made from yam flour?',
      options: ['Amala', 'Eba', 'Pap', 'Akara'],
      correct: ['Amala'],
      explanation: 'Amala is commonly prepared using yam flour, although other varieties exist.',
      image: '/assets/market-square/ingredients/crops-and-staples/yam.png',
      imageAlt: 'Yam',
    },
  ],
};

interface FoodTestProps {
  onExit: () => void;
}

export default function FoodTest({ onExit }: FoodTestProps) {
  const difficulty = useGameSettings((state) => state.difficulty);
  const currentQuestions = questions[difficulty];
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string[]>>({});
  const [checkedQuestions, setCheckedQuestions] = useState<Record<number, boolean>>({});
  const [finished, setFinished] = useState(false);

  const currentQuestion = currentQuestions[questionIndex];
  const selected = answers[questionIndex] ?? [];
  const submitted = checkedQuestions[questionIndex] === true;
  const score = currentQuestions.reduce((total, question, index) => {
    const answer = answers[index] ?? [];
    const checked = checkedQuestions[index] === true;
    const correct =
      answer.length === question.correct.length &&
      question.correct.every((item) => answer.includes(item));
    return total + (checked && correct ? 1 : 0);
  }, 0);

  function toggleAnswer(answer: string) {
    if (submitted) return;
    setAnswers((previous) => {
      const current = previous[questionIndex] ?? [];
      const next = currentQuestion.multiple
        ? current.includes(answer)
          ? current.filter((item) => item !== answer)
          : [...current, answer]
        : [answer];
      return { ...previous, [questionIndex]: next };
    });
  }

  function checkAnswer() {
    if (selected.length === 0 || submitted) return;
    setCheckedQuestions((previous) => ({ ...previous, [questionIndex]: true }));
  }

  function previousQuestion() {
    setQuestionIndex((previous) => Math.max(0, previous - 1));
  }

  function nextQuestion() {
    if (!submitted) return;
    if (questionIndex === currentQuestions.length - 1) {
      setFinished(true);
      return;
    }
    setQuestionIndex((previous) => Math.min(currentQuestions.length - 1, previous + 1));
  }

  function restart() {
    setQuestionIndex(0);
    setAnswers({});
    setCheckedQuestions({});
    setFinished(false);
  }

  if (finished) {
    const percentage = Math.round((score / currentQuestions.length) * 100);
    return (
      <GameResult
        emoji={percentage >= 80 ? '🏆' : percentage >= 40 ? '🌟' : '👏'}
        title="Food Test complete!"
        score={score}
        total={currentQuestions.length}
        againLabel="Try again"
        onAgain={restart}
        exitLabel="Back to Market Square"
        onExit={onExit}
      >
        <p>{percentage === 100 ? 'Amazing! You got every question right!' : percentage >= 60 ? 'Well done! You are learning so much.' : 'Good effort! Keep practising and you will get better.'}</p>
      </GameResult>
    );
  }

  const isCorrect =
    selected.length === currentQuestion.correct.length &&
    currentQuestion.correct.every((answer) => selected.includes(answer));

  return (
    <QuizBoard
      noun="Question"
      index={questionIndex}
      total={currentQuestions.length}
      score={score}
      art={
        currentQuestion.image ? (
          <img src={currentQuestion.image} alt={currentQuestion.imageAlt ?? ''} />
        ) : (
          <span className="game-emoji" aria-hidden="true">🍲</span>
        )
      }
      title={currentQuestion.question}
      hint={currentQuestion.multiple ? 'You can select more than one answer.' : undefined}
      onPrevious={previousQuestion}
      options={currentQuestion.options}
      selected={selected}
      correct={currentQuestion.correct}
      checked={submitted}
      onChoose={toggleAnswer}
      onCheck={checkAnswer}
      onNext={nextQuestion}
      nextLabel={questionIndex === currentQuestions.length - 1 ? 'See my results' : 'Next question'}
      feedbackTitle={isCorrect ? '🎉 Correct answer!' : '💡 Not quite!'}
    >
      <p>{currentQuestion.explanation}</p>
    </QuizBoard>
  );
}
