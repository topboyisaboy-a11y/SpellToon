import { useState } from 'react';
import { useGameSettings, type GameDifficulty } from '../settings/gameSettings';
import './LittleChef.css';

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
    ingredients: ['Rice', 'Tomatoes', 'Pepper', 'Onion', 'Palm oil'],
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

const ALL_INGREDIENTS = ['Beans', 'Onion', 'Pepper', 'Rice', 'Tomatoes', 'Palm oil', 'Maize', 'Water', 'Banana', 'Coconut', 'Yam'];

interface LittleChefProps { onExit: () => void; }

export default function LittleChef({ onExit }: LittleChefProps) {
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
  function startSteps() { setStep(0); setFinished(false); }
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

  return (
    <div className="little-chef">
      <div className="little-chef-top">
        <button onClick={recipe ? backToRecipes : onExit}>← {recipe ? 'Recipes' : 'Market Square'}</button>
        <span>👩‍🍳 LITTLE CHEF</span>
      </div>
      {!recipe ? (
        <>
          <p className="little-chef-kicker">YOUR VIRTUAL KITCHEN</p>
          <h1>What shall we make?</h1>
          <p className="little-chef-intro">Choose a Nigerian favourite and collect the ingredients. Cooking with real heat is always a grown-up's job.</p>
          <div className="little-chef-recipes">
            {RECIPES.map((item, index) => (
              <button className="little-chef-recipe" key={item.name} onClick={() => chooseRecipe(index)}>
                <img src={item.image} alt="An ingredient used in this recipe" />
                <strong>{item.name}</strong>
                <span>{item.description}</span>
                <small>Choose recipe →</small>
              </button>
            ))}
          </div>
        </>
      ) : finished ? (
        <div className="little-chef-finish">
          <div>🏅</div><p className="little-chef-kicker">KITCHEN COMPLETE</p>
          <h1>Well done, Little Chef!</h1>
          <p>You explored how to prepare {recipe.name}.</p>
          <div className="little-chef-fact"><strong>Did you know?</strong><p>{recipe.fact}</p></div>
          <button className="little-chef-primary" onClick={backToRecipes}>Choose another recipe</button>
        </div>
      ) : !checked ? (
        <>
          <div className="little-chef-recipe-heading">
            <img src={recipe.image} alt="An ingredient used in this recipe" />
            <div><p className="little-chef-kicker">INGREDIENT HUNT</p><h1>{recipe.name}</h1><p>{recipe.description}</p></div>
          </div>
          <p className="little-chef-question">Tap the ingredients you need:</p>
          <div className="little-chef-ingredients">
            {ingredientOptions.map((item) => (
              <button key={item} className={selected.includes(item) ? 'little-chef-ingredient selected' : 'little-chef-ingredient'} onClick={() => toggleIngredient(item)}>
                <span>{selected.includes(item) ? '✓' : '+'}</span>{item}
              </button>
            ))}
          </div>
          <button className="little-chef-primary" disabled={!selected.length} onClick={checkIngredients}>Check Ingredients →</button>
        </>
      ) : (
        <>
          <p className="little-chef-kicker">COOKING STEPS · {step + 1} OF {recipe.steps.length}</p>
          <h1>{recipe.name}</h1>
          <div className="little-chef-step-card"><span>👩‍🍳</span><strong>{recipe.steps[step]}</strong></div>
          {step === 0 && <div className="little-chef-feedback"><strong>{allCorrect ? '🎉 Perfect ingredient basket!' : '🌱 Good exploring!'}</strong><p>You found {correctCount} of {recipe.ingredients.length} needed ingredients. {recipe.fact}</p></div>}
          <div className="little-chef-step-progress"><div style={{width: `${((step + 1) / recipe.steps.length) * 100}%`}} /></div>
          <button className="little-chef-primary" onClick={nextStep}>{step === recipe.steps.length - 1 ? 'Finish Cooking ✓' : 'Next Step →'}</button>
          <button className="little-chef-secondary" onClick={backToRecipes}>Choose another recipe</button>
        </>
      )}
    </div>
  );
}
