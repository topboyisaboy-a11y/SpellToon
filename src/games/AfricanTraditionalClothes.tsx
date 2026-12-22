
import { useEffect, useRef, useState } from 'react';
import {
  useGameSettings,
  type GameDifficulty,
} from '../settings/gameSettings';
import './AfricanTraditionalClothes.css';

type ClothingQuestion = {
  title: string;
  emoji: string;
  illustration: 'agbada' | 'iro' | 'aso-oke' | 'isiagu' | 'george' | 'babban-riga' | 'hula' | 'zani';
  prompt: string;
  options: Record<GameDifficulty, string[]>;
  correct: Record<GameDifficulty, string[]>;
  fact: string;
  multiSelectChallenge?: boolean;
};

const QUESTIONS: ClothingQuestion[] = [
  {
    title: 'Yoruba Men',
    emoji: '👘',
    illustration: 'agbada',
    prompt: 'Which outfit is traditionally worn by Yoruba men?',
    options: {
      beginner: ['Agbada', 'School uniform'],
      growing: ['Agbada', 'Swimwear', 'Raincoat'],
      challenge: ['Agbada', 'Fila', 'Iro and buba', 'Gele'],
    },
    correct: {
      beginner: ['Agbada'],
      growing: ['Agbada'],
      challenge: ['Agbada', 'Fila'],
    },
    multiSelectChallenge: true,
    fact: 'Agbada is a flowing robe worn by men in Yoruba and other West African communities. Fila is a traditional cap.',
  },
  {
    title: 'Yoruba Women',
    emoji: '👗',
    illustration: 'iro',
    prompt: 'Which clothing combination is commonly associated with Yoruba women?',
    options: {
      beginner: ['Iro and buba', 'Jeans and hoodie'],
      growing: ['Iro and buba', 'Sports uniform', 'Raincoat'],
      challenge: ['Iro', 'Buba', 'Gele', 'Hula'],
    },
    correct: {
      beginner: ['Iro and buba'],
      growing: ['Iro and buba'],
      challenge: ['Iro', 'Buba', 'Gele'],
    },
    multiSelectChallenge: true,
    fact: 'Iro is a wrapper skirt, buba is a blouse, and gele is a head tie often worn for celebrations.',
  },
  {
    title: 'Aso-Oke',
    emoji: '🧵',
    illustration: 'aso-oke',
    prompt: 'Aso-Oke is best known as what?',
    options: {
      beginner: ['A woven Yoruba fabric', 'A type of shoe'],
      growing: ['A woven Yoruba fabric', 'A cooking pot', 'A musical instrument'],
      challenge: ['A woven Yoruba fabric', 'A type of fish', 'A cooking ingredient', 'A shoe'],
    },
    correct: {
      beginner: ['A woven Yoruba fabric'],
      growing: ['A woven Yoruba fabric'],
      challenge: ['A woven Yoruba fabric'],
    },
    fact: 'Aso-Oke is a handwoven textile strongly associated with Yoruba clothing and special occasions.',
  },
  {
    title: 'Igbo Men',
    emoji: '🧥',
    illustration: 'isiagu',
    prompt: 'Which outfit is associated with traditional Igbo men’s clothing?',
    options: {
      beginner: ['Isiagu', 'Winter jacket'],
      growing: ['Isiagu', 'School apron', 'Swimming costume'],
      challenge: ['Isiagu', 'Traditional red cap', 'Gele', 'Iro'],
    },
    correct: {
      beginner: ['Isiagu'],
      growing: ['Isiagu'],
      challenge: ['Isiagu', 'Traditional red cap'],
    },
    multiSelectChallenge: true,
    fact: 'Isiagu is a decorated traditional shirt often worn with trousers. Some men also wear a traditional red cap.',
  },
  {
    title: 'Igbo Women',
    emoji: '👚',
    illustration: 'george',
    prompt: 'Which items can be part of traditional Igbo women’s clothing?',
    options: {
      beginner: ['Wrapper and blouse', 'Football kit'],
      growing: ['Wrapper and blouse', 'Raincoat', 'School uniform'],
      challenge: ['Wrapper', 'Blouse', 'Head tie', 'Football boots'],
    },
    correct: {
      beginner: ['Wrapper and blouse'],
      growing: ['Wrapper and blouse'],
      challenge: ['Wrapper', 'Blouse', 'Head tie'],
    },
    multiSelectChallenge: true,
    fact: 'Igbo women may wear wrappers with blouses and head ties. George fabric is popular for many special-occasion outfits.',
  },
  {
    title: 'George Fabric',
    emoji: '🪡',
    illustration: 'george',
    prompt: 'George fabric is often used for which type of clothing?',
    options: {
      beginner: ['Traditional wrappers', 'Rain boots'],
      growing: ['Traditional wrappers', 'Cooking aprons', 'School bags'],
      challenge: ['Traditional wrappers and blouses', 'Cooking pots', 'Shoes', 'School books'],
    },
    correct: {
      beginner: ['Traditional wrappers'],
      growing: ['Traditional wrappers'],
      challenge: ['Traditional wrappers and blouses'],
    },
    fact: 'George fabric is worn in different Nigerian communities and is especially visible in many Igbo celebration outfits.',
  },
  {
    title: 'Hausa Men',
    emoji: '🧢',
    illustration: 'babban-riga',
    prompt: 'What is a traditional flowing outfit worn by Hausa men called?',
    options: {
      beginner: ['Babban riga', 'Iro'],
      growing: ['Babban riga', 'Gele', 'Buba'],
      challenge: ['Babban riga', 'Kaftan', 'Iro', 'Gele'],
    },
    correct: {
      beginner: ['Babban riga'],
      growing: ['Babban riga'],
      challenge: ['Babban riga', 'Kaftan'],
    },
    multiSelectChallenge: true,
    fact: 'Babban riga is a flowing robe worn by men in northern Nigeria and other parts of West Africa.',
  },
  {
    title: 'Hausa Headwear',
    emoji: '🎩',
    illustration: 'hula',
    prompt: 'What is the traditional cap commonly worn by Hausa men called?',
    options: {
      beginner: ['Hula', 'Gele'],
      growing: ['Hula', 'Iro', 'Buba'],
      challenge: ['Hula', 'Fila', 'Iro', 'Buba'],
    },
    correct: {
      beginner: ['Hula'],
      growing: ['Hula'],
      challenge: ['Hula'],
    },
    fact: 'Hula is a traditional cap worn by many Hausa men. Styles and designs can differ.',
  },
  {
    title: 'Hausa Women',
    emoji: '🧕',
    illustration: 'zani',
    prompt: 'Which clothing items may be worn by Hausa women?',
    options: {
      beginner: ['Wrapper and blouse', 'Agbada only'],
      growing: ['Wrapper and blouse', 'Football kit', 'School uniform'],
      challenge: ['Zani or wrapper', 'Blouse', 'Head covering', 'Fila'],
    },
    correct: {
      beginner: ['Wrapper and blouse'],
      growing: ['Wrapper and blouse'],
      challenge: ['Zani or wrapper', 'Blouse', 'Head covering'],
    },
    multiSelectChallenge: true,
    fact: 'Hausa women wear a variety of outfits, including wrappers, blouses and head coverings. Styles vary by occasion and personal choice.',
  },
  {
    title: 'Know Your Fabrics',
    emoji: '🧶',
    illustration: 'aso-oke',
    prompt: 'Which fabric is handwoven and strongly associated with Yoruba traditions?',
    options: {
      beginner: ['Aso-Oke', 'Denim'],
      growing: ['Aso-Oke', 'Plastic', 'Leather'],
      challenge: ['Aso-Oke', 'George', 'Denim', 'Nylon'],
    },
    correct: {
      beginner: ['Aso-Oke'],
      growing: ['Aso-Oke'],
      challenge: ['Aso-Oke'],
    },
    fact: 'Aso-Oke is a Yoruba handwoven fabric. Ankara and other fabrics are worn across many Nigerian communities.',
  },
];


function ClothingIllustration({ type }: { type: ClothingQuestion['illustration'] }) {
  const assets: Record<ClothingQuestion['illustration'], { src: string; alt: string; label: string }> = {
    agbada: {
      src: '/assets/traditional-clothes/agbada.png',
      alt: 'A full traditional blue Yoruba agbada outfit with matching fila cap',
      label: 'AGBADA & FILA',
    },
    iro: {
      src: '/assets/traditional-clothes/iro-buba-gele.png',
      alt: 'A Yoruba woman wearing a purple iro and buba wrapper outfit with a gele headwrap',
      label: 'IRO · BUBA · GELE',
    },
    'aso-oke': {
      src: '/assets/traditional-clothes/aso-oke.png',
      alt: 'A folded piece of colourful handwoven aso-oke fabric',
      label: 'ASO-OKE',
    },
    isiagu: {
      src: '/assets/traditional-clothes/isiagu.png',
      alt: 'A red Igbo isiagu shirt with traditional cap and trousers',
      label: 'ISIAGU',
    },
    george: {
      src: '/assets/traditional-clothes/george-wrapper.png',
      alt: 'A woman wearing a colourful traditional blouse and wrapper ensemble',
      label: 'GEORGE WRAPPER',
    },
    'babban-riga': {
      src: '/assets/traditional-clothes/babban-riga.png',
      alt: 'A light blue embroidered Hausa babban riga with matching cap',
      label: 'BABBAN RIGA',
    },
    hula: {
      src: '/assets/traditional-clothes/hula.png',
      alt: 'A richly embroidered traditional Hausa hula cap',
      label: 'HULA',
    },
    zani: {
      src: '/assets/traditional-clothes/zani.png',
      alt: 'A maroon traditional zani wrapper and matching head covering',
      label: 'ZANI',
    },
  };
  const asset = assets[type];

  return (
    <figure className="clothes-illustration">
      <img src={asset.src} alt={asset.alt} loading="eager" />
      <figcaption>{asset.label}</figcaption>
    </figure>
  );
}

interface AfricanTraditionalClothesProps {
  onExit: () => void;
}

export default function AfricanTraditionalClothes({
  onExit,
}: AfricanTraditionalClothesProps) {
  const difficulty = useGameSettings((state) => state.difficulty);

  const questionRef = useRef<HTMLElement | null>(null);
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
    difficulty === 'challenge' &&
    question.multiSelectChallenge === true;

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
    if (questionIndex === QUESTIONS.length - 1) {
      setFinished(true);
      return;
    }

    setQuestionIndex((previous) => previous + 1);
    setSelected([]);
    setChecked(false);
  }

  function restartGame() {
    setQuestionIndex(0);
    setSelected([]);
    setChecked(false);
    setScore(0);
    setFinished(false);
  }

  return (
    <div className="clothes-game">
      <header className="clothes-header">
        <button className="clothes-exit" onClick={onExit}>
          ← Back to Market Square
        </button>
        <span className="clothes-score">⭐ {score}</span>
      </header>

      {finished ? (
        <main className="clothes-result">
          <span className="clothes-hero-emoji">🏆</span>
          <p className="clothes-eyebrow">AFRICAN TRADITIONAL CLOTHES</p>
          <h1>Wonderful work!</h1>
          <div className="clothes-final-score">
            {score} <span>/ {QUESTIONS.length}</span>
          </div>
          <p>
            {score === QUESTIONS.length
              ? 'Amazing! You are a traditional clothing expert!'
              : 'Well done! You have discovered more about Nigerian clothing traditions.'}
          </p>
          <button className="clothes-primary" onClick={restartGame}>
            Play Again ↻
          </button>
          <button className="clothes-secondary" onClick={onExit}>
            Return to Market Square
          </button>
        </main>
      ) : (
        <main className="clothes-content">
          <div className="clothes-intro">
            <span className="clothes-hero-emoji">🧵</span>
            <div>
              <p className="clothes-eyebrow">MARKET SQUARE ACTIVITY</p>
              <h1>African Traditional Clothes</h1>
              <p>
                Discover Yoruba, Igbo and Hausa clothing, fabrics and accessories!
              </p>
            </div>
          </div>

          <div className="clothes-progress-row">
            <span>
              Question {questionIndex + 1} of {QUESTIONS.length}
            </span>
            <span>
              {Math.round(((questionIndex + 1) / QUESTIONS.length) * 100)}%
            </span>
          </div>

          <div className="clothes-progress">
            <div
              style={{
                width: `${((questionIndex + 1) / QUESTIONS.length) * 100}%`,
              }}
            />
          </div>

          <section key={questionIndex} className="clothes-question question-enter" ref={questionRef}>
            <ClothingIllustration type={question.illustration} />
            <p className="clothes-eyebrow">DISCOVER THE OUTFIT</p>
            <h2>{question.title}</h2>
            <p className="clothes-prompt">{question.prompt}</p>
            <p className="clothes-hint">
              {multiSelect
                ? 'Select all the correct answers.'
                : 'Choose the best answer.'}
            </p>

            <div className="clothes-options">
              {options.map((option) => {
                const isSelected = selected.includes(option);
                const isCorrectOption = correctAnswers.includes(option);

                let className = 'clothes-option';

                if (isSelected) className += ' clothes-option-selected';
                if (checked && isCorrectOption) className += ' clothes-option-correct';
                if (checked && isSelected && !isCorrectOption) {
                  className += ' clothes-option-wrong';
                }

                return (
                  <button
                    key={option}
                    className={className}
                    onClick={() => chooseOption(option)}
                    disabled={checked}
                  >
                    <span>{option}</span>
                    {checked && isCorrectOption && <span>✓</span>}
                    {checked && isSelected && !isCorrectOption && <span>✕</span>}
                  </button>
                );
              })}
            </div>

            {checked && (
              <div className="clothes-fact">
                <strong>
                  {isCorrect() ? '🎉 Correct! Well done!' : '🌟 Here is something to learn!'}
                </strong>
                <p>{question.fact}</p>
              </div>
            )}

            <div className="clothes-question-navigation">
              <button
                className="clothes-primary clothes-check-button"
                onClick={checkAnswer}
                disabled={selected.length === 0 || checked}
              >
                {checked ? 'Answer Checked ✓' : 'Check Answer'}
              </button>
              <button
                className="clothes-primary clothes-next-button"
                onClick={nextQuestion}
                disabled={!checked}
              >
                {questionIndex === QUESTIONS.length - 1 ? 'Finish Activity →' : 'Next Question →'}
              </button>
            </div>
          </section>
        </main>
      )}
    </div>
  );
}
