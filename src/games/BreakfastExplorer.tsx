import { useState } from 'react';
import { useGameSettings, type GameDifficulty } from '../settings/gameSettings';
import './BreakfastExplorer.css';

type BreakfastCard = {
  name: string;
  image: string;
  imageAlt: string;
  question: string;
  choices: Record<GameDifficulty, string[]>;
  answer: string;
  fact: string;
};

const BREAKFASTS: BreakfastCard[] = [
  {
    name: 'Pap (Ogi)',
    image: '/assets/market-square/ingredients/crops-and-staples/maize-meal-sack.png',
    imageAlt: 'Maize meal, an ingredient used to make pap',
    question: 'What grain is commonly used to make pap?',
    choices: { beginner: ['Maize', 'Yam'], growing: ['Maize', 'Beans', 'Rice'], challenge: ['Maize', 'Cassava', 'Groundnut', 'Yam'] },
    answer: 'Maize',
    fact: 'Pap, also called ogi or akamu in different places, is a smooth fermented cereal porridge. It is often made from maize, though other grains can also be used.',
  },
  {
    name: 'Akara',
    image: '/assets/market-square/ingredients/crops-and-staples/black-eyed-peas-bowl.png',
    imageAlt: 'Black-eyed peas used to prepare akara',
    question: 'What is the main ingredient in akara?',
    choices: { beginner: ['Beans', 'Rice'], growing: ['Beans', 'Maize', 'Yam'], challenge: ['Beans', 'Plantain', 'Wheat', 'Coconut'] },
    answer: 'Beans',
    fact: 'Akara is made from peeled and blended beans. The mixture is seasoned and fried into tasty bean cakes.',
  },
  {
    name: 'Moi Moi',
    image: '/assets/market-square/ingredients/crops-and-staples/black-eyed-peas-bowl.png',
    imageAlt: 'Black-eyed peas used to prepare moi moi',
    question: 'Which food is blended to make moi moi?',
    choices: { beginner: ['Beans', 'Banana'], growing: ['Beans', 'Rice', 'Cassava'], challenge: ['Beans', 'Maize', 'Yam', 'Cocoyam'] },
    answer: 'Beans',
    fact: 'Moi moi is a steamed bean pudding. It can be served at breakfast or enjoyed at other mealtimes.',
  },
  {
    name: 'Boiled Yam',
    image: '/assets/market-square/ingredients/crops-and-staples/yam.png',
    imageAlt: 'Fresh yam tuber',
    question: 'Which crop is boiled to make this breakfast food?',
    choices: { beginner: ['Yam', 'Maize'], growing: ['Yam', 'Beans', 'Rice'], challenge: ['Yam', 'Cassava', 'Coconut', 'Wheat'] },
    answer: 'Yam',
    fact: 'Yam can be boiled and served with sauces, vegetables, eggs or other accompaniments.',
  },
  {
    name: 'Beans',
    image: '/assets/market-square/food/soups-and-meals/beans-and-vegetable-bowl.png',
    imageAlt: 'A bowl of beans and vegetables',
    question: 'Which food is the main part of this meal?',
    choices: { beginner: ['Beans', 'Fish'], growing: ['Beans', 'Yam', 'Plantain'], challenge: ['Beans', 'Rice', 'Maize', 'Cassava'] },
    answer: 'Beans',
    fact: 'Beans are an important source of plant protein. Bean dishes are enjoyed in many Nigerian homes.',
  },
  {
    name: 'Rice Breakfast',
    image: '/assets/market-square/ingredients/crops-and-staples/rice-sack.png',
    imageAlt: 'A sack of rice grains',
    question: 'Which grain is used to prepare rice dishes?',
    choices: { beginner: ['Rice', 'Beans'], growing: ['Rice', 'Maize', 'Yam'], challenge: ['Rice', 'Wheat', 'Cassava', 'Cocoyam'] },
    answer: 'Rice',
    fact: 'Rice can be served at breakfast too. Families enjoy different rice dishes and combinations across Nigeria.',
  },
];

interface BreakfastExplorerProps { onExit: () => void; }

export default function BreakfastExplorer({ onExit }: BreakfastExplorerProps) {
  const difficulty = useGameSettings((state) => state.difficulty);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState('');
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [complete, setComplete] = useState(false);
  const item = BREAKFASTS[index];

  function check() {
    if (!choice || checked) return;
    if (choice === item.answer) setScore((value) => value + 1);
    setChecked(true);
  }

  function next() {
    if (index === BREAKFASTS.length - 1) { setComplete(true); return; }
    setIndex((value) => value + 1);
    setChoice('');
    setChecked(false);
  }

  function restart() {
    setIndex(0); setChoice(''); setChecked(false); setScore(0); setComplete(false);
  }

  return (
    <div className="breakfast-game">
      <div className="breakfast-top">
        <button onClick={onExit}>← Back to Market Square</button>
        <span>⭐ {score}</span>
      </div>
      {complete ? (
        <div className="breakfast-result">
          <div className="breakfast-result-icon">{score === BREAKFASTS.length ? '🏆' : '🍽️'}</div>
          <p className="breakfast-eyebrow">MARKET SQUARE ADVENTURE</p>
          <h1>Breakfast Explorer complete!</h1>
          <strong className="breakfast-final-score">{score} / {BREAKFASTS.length}</strong>
          <p>You explored Nigerian breakfast foods and the ingredients used to make them.</p>
          <button className="breakfast-primary" onClick={restart}>Play Again ↻</button>
          <button className="breakfast-secondary" onClick={onExit}>Return to Market Square</button>
        </div>
      ) : (
        <>
          <div className="breakfast-progress-label"><span>FOOD {index + 1} OF {BREAKFASTS.length}</span><span>{Math.round(((index + 1) / BREAKFASTS.length) * 100)}%</span></div>
          <div className="breakfast-progress"><div style={{ width: `${((index + 1) / BREAKFASTS.length) * 100}%` }} /></div>
          <div className="breakfast-card">
            <img src={item.image} alt={item.imageAlt} />
            <p className="breakfast-eyebrow">NIGERIAN BREAKFAST DISCOVERY</p>
            <h1>{item.name}</h1>
            <p className="breakfast-question">{item.question}</p>
            <div className="breakfast-options">
              {item.choices[difficulty].map((option) => (
                <button key={option} disabled={checked} className={`breakfast-option ${choice === option ? 'is-selected' : ''} ${checked && option === item.answer ? 'is-correct' : ''} ${checked && choice === option && choice !== item.answer ? 'is-wrong' : ''}`} onClick={() => setChoice(option)}>
                  {option}{checked && option === item.answer ? ' ✓' : checked && choice === option ? ' ✕' : ''}
                </button>
              ))}
            </div>
            {checked && <div className="breakfast-fact"><strong>{choice === item.answer ? '🎉 Correct!' : '🌟 Let’s learn!'}</strong><p>{item.fact}</p></div>}
            <div className="breakfast-actions">
              <button className="breakfast-primary" onClick={check} disabled={!choice || checked}>Check Answer</button>
              <button className="breakfast-primary" onClick={next} disabled={!checked}>{index === BREAKFASTS.length - 1 ? 'Finish Adventure →' : 'Next Food →'}</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
