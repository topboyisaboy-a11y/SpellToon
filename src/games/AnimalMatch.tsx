import { useState } from 'react';
import { useGameSettings } from '../settings/gameSettings';
import { GameResult, QuizBoard } from './GameKit';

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

  if (complete) {
    return (
      <GameResult
        emoji="🏆"
        title="Safari Explorer!"
        score={score}
        total={ANIMALS.length}
        againLabel="Explore again"
        onAgain={restart}
        exitLabel="Back to Safari Land"
        onExit={onExit}
      >
        <p>You met eight amazing African animals and learned about their homes.</p>
      </GameResult>
    );
  }

  return (
    <QuizBoard
      noun="Animal"
      index={index}
      total={ANIMALS.length}
      score={score}
      art={<span className="game-emoji" role="img" aria-label={checked ? animal.name : 'Mystery animal'}>{animal.emoji}</span>}
      title="Can you name this animal?"
      prompt={difficulty === 'beginner' ? 'Look at the animal and choose its name.' : animal.clue}
      options={options}
      selected={choice ? [choice] : []}
      correct={[animal.name]}
      checked={checked}
      onChoose={setChoice}
      onCheck={checkAnswer}
      onNext={nextAnimal}
      nextLabel={index === ANIMALS.length - 1 ? 'Finish safari' : 'Next animal'}
      feedbackTitle={choice === animal.name ? '🎉 You got it!' : `🌟 This is a ${animal.name}!`}
    >
      <p>{animal.fact}</p>
      <p>🏡 Home: {animal.habitat}</p>
    </QuizBoard>
  );
}
