import { useState } from 'react';
import { useGameSettings, type GameDifficulty } from '../settings/gameSettings';
import './AnimalMatch.css';

type Animal = {
  name: string;
  emoji: string;
  clue: string;
  fact: string;
  habitat: string;
};

const ANIMALS: Animal[] = [
  { name: 'Lion', emoji: '🦁', clue: 'I have a loud roar and a furry mane.', fact: 'Lions live in groups called prides. They are often found in grasslands and open woodlands.', habitat: 'Grassland' },
  { name: 'Elephant', emoji: '🐘', clue: 'I have a long trunk and very big ears.', fact: 'African elephants use their trunks to smell, drink water, pick up food and greet one another.', habitat: 'Savanna and forest' },
  { name: 'Giraffe', emoji: '🦒', clue: 'I have a very long neck and long legs.', fact: 'A giraffe uses its long neck and tongue to reach leaves high in trees.', habitat: 'Savanna' },
  { name: 'Zebra', emoji: '🦓', clue: 'My body has black and white stripes.', fact: 'Every zebra has its own stripe pattern, a little like a fingerprint.', habitat: 'Grassland' },
  { name: 'Hippopotamus', emoji: '🦛', clue: 'I spend much of my day in rivers and pools.', fact: 'Hippos spend lots of time in water to help keep their bodies cool.', habitat: 'Rivers and wetlands' },
  { name: 'Crocodile', emoji: '🐊', clue: 'I have a long tail, strong jaws and live near water.', fact: 'Crocodiles are reptiles. They lay eggs and have tough, scaly skin.', habitat: 'Rivers and wetlands' },
  { name: 'Monkey', emoji: '🐒', clue: 'I can climb trees and use my hands to hold food.', fact: 'Many monkeys live in groups and use calls, gestures and facial expressions to communicate.', habitat: 'Forests and woodlands' },
  { name: 'Ostrich', emoji: '🪶', clue: 'I am a very tall bird that cannot fly.', fact: 'The ostrich is the largest living bird. Its strong legs help it run fast.', habitat: 'Open dry grassland' },
];

interface AnimalMatchProps { onExit: () => void; }

export default function AnimalMatch({ onExit }: AnimalMatchProps) {
  const difficulty = useGameSettings((state) => state.difficulty);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState('');
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [complete, setComplete] = useState(false);
  const animal = ANIMALS[index];

  function optionsFor(item: Animal, position: number): string[] {
    const total = difficulty === 'beginner' ? 2 : difficulty === 'growing' ? 3 : 4;
    const names = ANIMALS.filter((entry) => entry.name !== item.name).map((entry) => entry.name);
    const distractors = names.slice((position * 2) % names.length, (position * 2) % names.length + total - 1);
    const filled = [...distractors, ...names.filter((name) => !distractors.includes(name))].slice(0, total - 1);
    const answerPosition = position % total;
    filled.splice(answerPosition, 0, item.name);
    return filled;
  }

  const options = optionsFor(animal, index);

  function checkAnswer() {
    if (!choice || checked) return;
    if (choice === animal.name) setScore((value) => value + 1);
    setChecked(true);
  }

  function nextAnimal() {
    if (index === ANIMALS.length - 1) { setComplete(true); return; }
    setIndex((value) => value + 1);
    setChoice('');
    setChecked(false);
  }

  function restart() {
    setIndex(0); setChoice(''); setChecked(false); setScore(0); setComplete(false);
  }

  return (
    <div className="animal-match">
      <div className="animal-match-top">
        <button onClick={onExit}>← Back to Safari Land</button>
        <span>⭐ {score}</span>
      </div>
      {complete ? (
        <div className="animal-match-result">
          <div className="animal-match-big-emoji">🏆</div>
          <p className="animal-match-eyebrow">SAFARI LAND ADVENTURE</p>
          <h1>Safari Explorer!</h1>
          <strong className="animal-match-score">{score} / {ANIMALS.length}</strong>
          <p>You met eight amazing African animals and learned about their homes.</p>
          <button className="animal-match-primary" onClick={restart}>Explore Again ↻</button>
          <button className="animal-match-secondary" onClick={onExit}>Return to Safari Land</button>
        </div>
      ) : (
        <>
          <div className="animal-match-progress-label"><span>ANIMAL {index + 1} OF {ANIMALS.length}</span><span>{Math.round(((index + 1) / ANIMALS.length) * 100)}%</span></div>
          <div className="animal-match-progress"><div style={{ width: `${((index + 1) / ANIMALS.length) * 100}%` }} /></div>
          <div className="animal-match-card">
            <p className="animal-match-eyebrow">WHO AM I?</p>
            <div className="animal-match-illustration" role="img" aria-label={animal.name}>{animal.emoji}</div>
            <h1>Can you name this animal?</h1>
            <p className="animal-match-clue">{difficulty === 'beginner' ? 'Look at the animal and choose its name.' : animal.clue}</p>
            <div className="animal-match-options">
              {options.map((option) => (
                <button key={option} disabled={checked} className={`animal-match-option ${choice === option ? 'is-selected' : ''} ${checked && option === animal.name ? 'is-correct' : ''} ${checked && choice === option && choice !== animal.name ? 'is-wrong' : ''}`} onClick={() => setChoice(option)}>
                  {option}{checked && option === animal.name ? ' ✓' : checked && choice === option ? ' ✕' : ''}
                </button>
              ))}
            </div>
            {checked && <div className="animal-match-fact"><strong>{choice === animal.name ? '🎉 You got it!' : `🌟 This is a ${animal.name}!`}</strong><p>{animal.fact}</p><span>🏡 Habitat: {animal.habitat}</span></div>}
            <div className="animal-match-actions">
              <button className="animal-match-primary" onClick={checkAnswer} disabled={!choice || checked}>Check Answer</button>
              <button className="animal-match-primary" onClick={nextAnimal} disabled={!checked}>{index === ANIMALS.length - 1 ? 'Finish Safari →' : 'Next Animal →'}</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
