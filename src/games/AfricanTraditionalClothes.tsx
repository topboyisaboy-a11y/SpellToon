
import { useState } from 'react';
import {
  useGameSettings,
  type GameDifficulty,
} from '../settings/gameSettings';
import { GameResult, QuizBoard } from './GameKit';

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


const CLOTHING_IMAGE_PATHS: Record<ClothingQuestion['illustration'], string> = {
  // These point to the ten individual crops made from the supplied reference sheet.
  agbada: '/assets/traditional-clothes/individual/02-mens-red-outfit.png',
  iro: '/assets/traditional-clothes/individual/06-womens-blue-outfit.png',
  'aso-oke': '/assets/traditional-clothes/individual/01-mens-blue-outfit.png',
  isiagu: '/assets/traditional-clothes/individual/03-mens-black-red-outfit.png',
  george: '/assets/traditional-clothes/individual/07-womens-red-outfit.png',
  'babban-riga': '/assets/traditional-clothes/individual/05-mens-cream-outfit.png',
  hula: '/assets/traditional-clothes/individual/04-mens-blue-kaftan.png',
  zani: '/assets/traditional-clothes/individual/10-womens-yellow-green-outfit.png',
};

function ClothingIllustration({ type }: { type: ClothingQuestion['illustration'] }) {
  const labels: Record<ClothingQuestion['illustration'], string> = {
    agbada: 'Yoruba agbada and fila outfit',
    iro: 'Yoruba iro, buba and gele outfit',
    'aso-oke': 'Aso-Oke handwoven fabric',
    isiagu: 'Igbo isiagu outfit',
    george: 'Igbo George wrapper outfit',
    'babban-riga': 'Hausa babban riga outfit',
    hula: 'Traditional Hausa hula cap',
    zani: 'Hausa zani outfit',
  };

  return (
    <img
      src={CLOTHING_IMAGE_PATHS[type]}
      alt={labels[type]}
      width="420"
      height="500"
      loading="eager"
      decoding="async"
    />
  );
}

interface AfricanTraditionalClothesProps {
  onExit: () => void;
}

export default function AfricanTraditionalClothes({
  onExit,
}: AfricanTraditionalClothesProps) {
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

  if (finished) {
    return (
      <GameResult
        emoji="🏆"
        title="Wonderful work!"
        score={score}
        total={QUESTIONS.length}
        againLabel="Play again"
        onAgain={restartGame}
        exitLabel="Back to Market Square"
        onExit={onExit}
      >
        <p>{score === QUESTIONS.length ? 'Amazing! You are a traditional clothing expert!' : 'Well done! You have discovered more about Nigerian clothing traditions.'}</p>
      </GameResult>
    );
  }

  return (
    <QuizBoard
      noun="Question"
      index={questionIndex}
      total={QUESTIONS.length}
      score={score}
      art={<ClothingIllustration type={question.illustration} />}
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
      nextLabel={questionIndex === QUESTIONS.length - 1 ? 'Finish' : 'Next question'}
      feedbackTitle={isCorrect() ? '🎉 Correct! Well done!' : '🌟 Here is something to learn!'}
    >
      <p>{question.fact}</p>
    </QuizBoard>
  );
}
