import { useState } from 'react';
import { useGameSettings } from '../settings/gameSettings';
import './NatureExplorer.css';

type Habitat = {
  name: string;
  emoji: string;
  clue: string;
  fact: string;
  example: string;
};

const HABITATS: Habitat[] = [
  { name: 'Rainforest', emoji: '🌳', clue: 'This place has many tall trees, thick green plants and lots of rain.', fact: 'Rainforests are warm and wet. Many plants and animals live in different layers of the forest.', example: 'The Congo Basin is a major rainforest in Central Africa.' },
  { name: 'Savanna', emoji: '🌾', clue: 'This place has wide grasslands with scattered trees.', fact: 'The savanna has wet and dry seasons. Grasses grow widely, and animals such as elephants and giraffes live here.', example: 'African elephants and giraffes can be found in many African savannas.' },
  { name: 'Wetland', emoji: '🪷', clue: 'This place has very wet soil and shallow water for much of the year.', fact: 'Wetlands help store water and provide homes for birds, fish, frogs and many plants.', example: 'The Hadejia-Nguru wetlands in northern Nigeria are important for wildlife and people.' },
  { name: 'Desert', emoji: '🏜️', clue: 'This place gets very little rain and can be hot and dry.', fact: 'Deserts receive very little rainfall. Some plants and animals have special ways to save water.', example: 'The Sahara is the largest hot desert in the world.' },
  { name: 'Ocean', emoji: '🌊', clue: 'This huge body of salty water is home to fish, turtles and whales.', fact: 'Oceans cover most of Earth. They help regulate our climate and support many living things.', example: 'The Atlantic Ocean borders the coast of West Africa.' },
  { name: 'River', emoji: '🏞️', clue: 'This is flowing fresh water that moves across the land.', fact: 'Rivers carry water across the land. People, plants and animals depend on healthy rivers.', example: 'The River Niger is one of the major rivers in West Africa.' },
  { name: 'Mountain', emoji: '⛰️', clue: 'This is a very high area of land with steep sides.', fact: 'Higher places are often cooler than nearby lowlands. Different plants and animals can live at different heights.', example: 'The Aso Rock area and the Cameroon highlands are examples of dramatic highland landscapes in the region.' },
  { name: 'Grassland', emoji: '🌱', clue: 'This open place is mostly covered with grasses and has few trees.', fact: 'Grasslands provide food and shelter for insects, grazing animals and birds.', example: 'Some African grasslands support antelope, zebras and many kinds of birds.' },
];

interface NatureExplorerProps { onExit: () => void; }

export default function NatureExplorer({ onExit }: NatureExplorerProps) {
  const difficulty = useGameSettings((state) => state.difficulty);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState('');
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [complete, setComplete] = useState(false);
  const habitat = HABITATS[index];
  const optionCount = difficulty === 'beginner' ? 2 : difficulty === 'growing' ? 3 : 4;
  const distractors = HABITATS.filter((item) => item.name !== habitat.name);
  const options = [
    ...distractors.slice((index * 2) % distractors.length, (index * 2) % distractors.length + optionCount - 1),
    ...distractors.filter((item) => !distractors.slice((index * 2) % distractors.length, (index * 2) % distractors.length + optionCount - 1).includes(item)).slice(0, optionCount - 1),
  ].map((item) => item.name);
  options.splice(index % optionCount, 0, habitat.name);

  function checkAnswer() {
    if (!choice || checked) return;
    if (choice === habitat.name) setScore((value) => value + 1);
    setChecked(true);
  }

  function nextHabitat() {
    if (index === HABITATS.length - 1) { setComplete(true); return; }
    setIndex((value) => value + 1);
    setChoice('');
    setChecked(false);
  }

  function restart() {
    setIndex(0); setChoice(''); setChecked(false); setScore(0); setComplete(false);
  }

  return (
    <div className="nature-explorer">
      <div className="nature-explorer-top">
        <button onClick={onExit}>← Back to Safari Land</button>
        <span>⭐ {score}</span>
      </div>
      {complete ? (
        <div className="nature-explorer-result">
          <div className="nature-explorer-big-emoji">🌍</div>
          <p className="nature-explorer-eyebrow">SAFARI LAND DISCOVERY</p>
          <h1>Nature Explorer!</h1>
          <strong className="nature-explorer-score">{score} / {HABITATS.length}</strong>
          <p>You explored eight natural places and learned why they matter.</p>
          <button className="nature-explorer-primary" onClick={restart}>Explore Again ↻</button>
          <button className="nature-explorer-secondary" onClick={onExit}>Return to Safari Land</button>
        </div>
      ) : (
        <>
          <div className="nature-explorer-progress-label"><span>DISCOVERY {index + 1} OF {HABITATS.length}</span><span>{Math.round(((index + 1) / HABITATS.length) * 100)}%</span></div>
          <div className="nature-explorer-progress"><div style={{ width: `${((index + 1) / HABITATS.length) * 100}%` }} /></div>
          <div className="nature-explorer-card">
            <p className="nature-explorer-eyebrow">WHERE AM I?</p>
            <div className="nature-explorer-illustration" role="img" aria-label={habitat.name}>{habitat.emoji}</div>
            <h1>Which natural place is this?</h1>
            <p className="nature-explorer-clue">{difficulty === 'beginner' ? 'Look at the picture and choose the place.' : habitat.clue}</p>
            <div className="nature-explorer-options">
              {options.map((option) => (
                <button key={option} disabled={checked} className={`nature-explorer-option ${choice === option ? 'is-selected' : ''} ${checked && option === habitat.name ? 'is-correct' : ''} ${checked && choice === option && choice !== habitat.name ? 'is-wrong' : ''}`} onClick={() => setChoice(option)}>
                  {option}{checked && option === habitat.name ? ' ✓' : checked && choice === option ? ' ✕' : ''}
                </button>
              ))}
            </div>
            {checked && <div className="nature-explorer-fact"><strong>{choice === habitat.name ? '🎉 That is right!' : `🌟 This is a ${habitat.name}!`}</strong><p>{habitat.fact}</p><span>📍 Example: {habitat.example}</span></div>}
            <div className="nature-explorer-actions">
              <button className="nature-explorer-primary" onClick={checkAnswer} disabled={!choice || checked}>Check Answer</button>
              <button className="nature-explorer-primary" onClick={nextHabitat} disabled={!checked}>{index === HABITATS.length - 1 ? 'Finish Discovery →' : 'Next Place →'}</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
