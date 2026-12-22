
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
  const palette = {
    agbada: { main: '#176b55', trim: '#f3d18a', accent: '#d89a36' },
    iro: { main: '#b33d62', trim: '#f7d88d', accent: '#244f85' },
    'aso-oke': { main: '#245c9b', trim: '#f4cf69', accent: '#e7e1d1' },
    isiagu: { main: '#8d2637', trim: '#e9c66c', accent: '#1d332d' },
    george: { main: '#315d9a', trim: '#e9c66c', accent: '#b83d62' },
    'babban-riga': { main: '#d6b65d', trim: '#fff0bd', accent: '#315d78' },
    hula: { main: '#e7e0d0', trim: '#315d78', accent: '#b78a39' },
    zani: { main: '#6b4b8e', trim: '#f0cf82', accent: '#d66b53' },
  }[type];
  const female = type === 'iro' || type === 'george' || type === 'zani';
  const isFabric = type === 'aso-oke' || type === 'george';
  const isCap = type === 'hula';
  const isWideRobe = type === 'agbada' || type === 'babban-riga';

  return (
    <svg className="clothes-illustration" viewBox="0 0 320 230" role="img"
      aria-label={
        type === 'agbada' ? 'Yoruba man wearing a flowing embroidered agbada and fila cap' :
        type === 'iro' ? 'Yoruba woman wearing an iro wrapper, buba blouse and gele headwrap' :
        type === 'aso-oke' ? 'Colourful folded handwoven aso-oke fabric' :
        type === 'isiagu' ? 'Igbo man wearing a red isiagu shirt and traditional cap' :
        type === 'george' ? 'Igbo woman wearing a george wrapper and blouse with head tie' :
        type === 'babban-riga' ? 'Hausa man wearing a flowing babban riga robe' :
        type === 'hula' ? 'Traditional Hausa embroidered hula cap' :
        'Hausa woman wearing a zani wrapper, blouse and head covering'
      }>
      <defs>
        <pattern id={`cloth-weave-${type}`} width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M0 0L10 10M10 0L0 10" stroke={palette.trim} strokeWidth="1.5" opacity=".72"/>
          <path d="M5 0V10M0 5H10" stroke={palette.accent} strokeWidth=".8" opacity=".55"/>
        </pattern>
        <linearGradient id={`cloth-gradient-${type}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={palette.main}/>
          <stop offset="100%" stopColor={palette.accent}/>
        </linearGradient>
      </defs>
      <ellipse cx="160" cy="211" rx="94" ry="10" fill="#49362e" opacity=".12"/>
      {isFabric ? (
        <g>
          <path d="M62 63Q160 25 258 63L244 187Q160 207 76 187Z" fill={`url(#cloth-gradient-${type})`}/>
          <path d="M62 63Q160 25 258 63L244 187Q160 207 76 187Z" fill={`url(#cloth-weave-${type})`}/>
          <path d="M78 83Q160 112 242 83M76 157Q160 183 244 157" fill="none" stroke={palette.trim} strokeWidth="5"/>
          <path d="M92 70V180M228 70V180" stroke={palette.trim} strokeWidth="3" opacity=".9"/>
          <path d="M118 64Q160 88 202 64" fill="none" stroke="#fff1c5" strokeWidth="4"/>
        </g>
      ) : isCap ? (
        <g>
          <path d="M75 130Q80 45 160 37Q240 45 245 130Q160 151 75 130Z" fill={palette.main} stroke={palette.accent} strokeWidth="5"/>
          <path d="M83 119Q160 140 237 119" fill="none" stroke={palette.trim} strokeWidth="8"/>
          <path d="M106 78Q160 101 214 78M98 96Q160 119 222 96" fill="none" stroke={palette.accent} strokeWidth="4"/>
          <path d="M160 48V120" stroke={palette.trim} strokeWidth="3"/>
        </g>
      ) : (
        <g>
          <circle cx="160" cy="39" r="24" fill="#9b6847"/>
          {female ? (
            <>
              <path d="M126 42Q111 4 160 5Q209 4 194 42L187 75H133Z" fill={palette.accent}/>
              <path d="M119 34Q160 -2 201 34L190 53Q160 36 130 54Z" fill={palette.main} stroke={palette.trim} strokeWidth="4"/>
              <path d="M111 78Q160 58 209 78L239 194H81Z" fill={`url(#cloth-gradient-${type})`} stroke={palette.accent} strokeWidth="3"/>
              <path d="M92 145Q160 164 228 145" fill="none" stroke={palette.trim} strokeWidth="8"/>
              <path d="M118 88L202 88L218 190H102Z" fill={`url(#cloth-weave-${type})`} opacity=".7"/>
              <path d="M129 80L120 122M191 80L200 122" stroke={palette.trim} strokeWidth="5"/>
            </>
          ) : (
            <>
              <path d={isWideRobe ? "M111 70Q160 47 209 70L270 193Q160 218 50 193Z" : "M119 70L201 70L225 193H95Z"}
                fill={`url(#cloth-gradient-${type})`} stroke={palette.accent} strokeWidth="3"/>
              <path d="M133 72L187 72L196 132L124 132Z" fill={`url(#cloth-weave-${type})`} opacity=".85"/>
              <path d="M145 74V137M175 74V137" stroke={palette.trim} strokeWidth="4"/>
              <path d="M132 91Q160 107 188 91" fill="none" stroke={palette.trim} strokeWidth="4"/>
              {type === 'isiagu' && <g fill={palette.trim}><path d="M140 145l7 7-7 7-7-7zM180 145l7 7-7 7-7-7zM160 163l7 7-7 7-7-7z"/></g>}
              {type === 'agbada' && <path d="M112 71L78 185M208 71L242 185" stroke={palette.trim} strokeWidth="5"/>}
              {type === 'babban-riga' && <path d="M139 76Q160 91 181 76M127 111Q160 127 193 111M116 150Q160 167 204 150" fill="none" stroke={palette.trim} strokeWidth="4"/>}
            </>
          )}
        </g>
      )}
      <text x="160" y="226" textAnchor="middle" fontSize="10" fontWeight="800" letterSpacing="1.5" fill="#80664e">
        {type === 'agbada' ? 'AGBADA & FILA' : type === 'iro' ? 'IRO · BUBA · GELE' : type === 'aso-oke' ? 'ASO-OKE' : type === 'isiagu' ? 'ISIAGU' : type === 'george' ? 'GEORGE WRAPPER' : type === 'babban-riga' ? 'BABBAN RIGA' : type === 'hula' ? 'HULA' : 'ZANI'}
      </text>
    </svg>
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
