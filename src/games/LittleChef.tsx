import { useState } from 'react';
import { useGameSettings } from '../settings/gameSettings';
import { GameProgress, GameResult, IslandArt } from './GameKit';

type Recipe = {
  name: string;
  image: string;
  description: string;
  ingredients: string[];
  extras: string[];
  steps: string[];
  fact: string;
};

const RECIPES: Recipe[] = [
  {
    name: 'Akara',
    image: '/assets/market-square/ingredients/crops-and-staples/black-eyed-peas-bowl.png',
    description: 'Make a virtual batch of Nigerian bean cakes.',
    ingredients: ['Beans', 'Onion', 'Pepper'],
    extras: ['Rice', 'Banana', 'Coconut'],
    steps: ['Choose and wash the beans.', 'Blend the beans with onion and pepper.', 'Shape the mixture into small portions.', 'Ask a grown-up to fry the akara safely.'],
    fact: 'Akara is made from peeled beans. It is enjoyed in many parts of Nigeria, often with pap or bread.',
  },
  {
    name: 'Jollof Rice',
    image: '/assets/market-square/ingredients/crops-and-staples/rice-sack.png',
    description: 'Gather the ingredients for a colourful rice dish.',
    ingredients: ['Rice', 'Tomatoes', 'Pepper', 'Onion', 'Groundnut oil'],
    extras: ['Beans', 'Yam', 'Banana'],
    steps: ['Wash the rice.', 'Prepare a tomato, pepper and onion mixture.', 'Combine the rice with the prepared sauce.', 'Ask a grown-up to cook it until the rice is tender.'],
    fact: 'Jollof rice is a much-loved West African dish. Families have their own ways of seasoning and preparing it.',
  },
  {
    name: 'Pap (Ogi)',
    image: '/assets/market-square/ingredients/crops-and-staples/maize-meal-sack.png',
    description: 'Discover the grain used to prepare a smooth breakfast porridge.',
    ingredients: ['Maize', 'Water'],
    extras: ['Beans', 'Tomatoes', 'Yam'],
    steps: ['Start with fermented maize paste.', 'Mix the paste with a little cool water.', 'Ask a grown-up to add hot water while stirring carefully.', 'Wait for the pap to cool to a safe eating temperature.'],
    fact: 'Pap is also called ogi or akamu. It is commonly made from fermented maize, although other grains can be used too.',
  },
];


export default function LittleChef() {
  const difficulty = useGameSettings((state) => state.difficulty);
  const [recipeIndex, setRecipeIndex] = useState<number | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [step, setStep] = useState(0);
  const [finished, setFinished] = useState(false);
  const recipe = recipeIndex === null ? null : RECIPES[recipeIndex];
  const ingredientOptions = difficulty === 'beginner'
    ? recipe?.ingredients ?? []
    : difficulty === 'growing'
      ? [...(recipe?.ingredients ?? []), ...(recipe?.extras.slice(0, 2) ?? [])]
      : [...(recipe?.ingredients ?? []), ...(recipe?.extras ?? [])];

  function chooseRecipe(index: number) {
    setRecipeIndex(index); setSelected([]); setChecked(false); setStep(0); setFinished(false);
  }
  function toggleIngredient(item: string) {
    if (checked) return;
    setSelected((current) => current.includes(item) ? current.filter((value) => value !== item) : [...current, item]);
  }
  function checkIngredients() { if (recipe && selected.length) setChecked(true); }
  function nextStep() {
    if (!recipe) return;
    if (step >= recipe.steps.length - 1) setFinished(true);
    else setStep((value) => value + 1);
  }
  function backToRecipes() {
    setRecipeIndex(null); setSelected([]); setChecked(false); setStep(0); setFinished(false);
  }
  const correctCount = recipe ? selected.filter((item) => recipe.ingredients.includes(item)).length : 0;
  const allCorrect = recipe ? recipe.ingredients.every((item) => selected.includes(item)) && selected.every((item) => recipe.ingredients.includes(item)) : false;

  if (!recipe) {
    return (
      <div className="explorer">
        <p className="game-intro">What shall we make? Pick a recipe and collect the ingredients. Cooking with real heat is always a grown-up's job.</p>
        <section className="game-tiles is-wide" aria-label="Recipes">
          {RECIPES.map((item, index) => (
            <button type="button" className="game-tile" key={item.name} onClick={() => chooseRecipe(index)}>
              <img src={item.image} alt="" />
              <strong>{item.name}</strong>
              <span>{item.description}</span>
            </button>
          ))}
        </section>
      </div>
    );
  }

  if (finished) {
    return (
      <GameResult emoji="🏅" title="Well done, Little Chef!" againLabel="Choose another recipe" onAgain={backToRecipes}>
        <p>You explored how to prepare {recipe.name}.</p>
        <p>Did you know? {recipe.fact}</p>
      </GameResult>
    );
  }

  if (!checked) {
    return (
      <div className="quiz">
        <IslandArt><img src={recipe.image} alt="" /></IslandArt>
        <section className="quiz-ask">
          <h2>{recipe.name}</h2>
          <p className="quiz-prompt">Tap the ingredients you need.</p>
          <div className="game-options">
            {ingredientOptions.map((item) => {
              const chosen = selected.includes(item);
              return (
                <button type="button" key={item} aria-pressed={chosen} className={`game-option${chosen ? ' is-selected' : ''}`} onClick={() => toggleIngredient(item)}>
                  <span>{item}</span>
                  {chosen && <span aria-hidden="true">✓</span>}
                </button>
              );
            })}
          </div>
        </section>
        <div className="game-dock">
          <div className="game-actions">
            <button type="button" className="game-button is-quiet" onClick={backToRecipes}>Recipes</button>
            <button type="button" className="game-button" disabled={!selected.length} onClick={checkIngredients}>Check ingredients</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="quiz">
      <GameProgress label={`Step ${step + 1} of ${recipe.steps.length}`} value={(step + 1) / recipe.steps.length} />
      <IslandArt><span className="game-emoji" aria-hidden="true">👩‍🍳</span></IslandArt>
      <section className="quiz-ask" key={step}>
        <h2>{recipe.name}</h2>
        <p className="game-step">{recipe.steps[step]}</p>
      </section>
      <div className="game-dock">
        {step === 0 && (
          <div className={`game-feedback${allCorrect ? ' is-right' : ''}`}>
            <strong>{allCorrect ? '🎉 Perfect ingredient basket!' : '🌱 Good exploring!'}</strong>
            <p>You found {correctCount} of {recipe.ingredients.length} needed ingredients. {recipe.fact}</p>
          </div>
        )}
        <div className="game-actions">
          <button type="button" className="game-button is-quiet" onClick={backToRecipes}>Recipes</button>
          <button type="button" className="game-button" onClick={nextStep}>{step === recipe.steps.length - 1 ? 'Finish cooking' : 'Next step'}</button>
        </div>
      </div>
    </div>
  );
}
