// The nine older market games, rebuilt so that each has its own thing to do with your hands.
// As in content.ts, every spoken sentence is here, so run tools/school-voice.py after a change.
import { countSay, word } from '../school/content.ts';
import type { Level } from '../school/content.ts';
import { capital, mixedUp, shuffle } from './goods.ts';
import type { Card } from './goods.ts';
import { number, numberSay } from './more.ts';

export type OldId = 'clothes' | 'foods' | 'breakfast' | 'plates' | 'origins' | 'fishing' | 'snacks' | 'chef' | 'party';

export const OLD_GAMES: { id: OldId; title: string; emoji: string; description: string }[] = [
  { id: 'clothes', title: 'Nigerian Clothes', emoji: '👗', description: 'Shadows, pairs and guess who.' },
  { id: 'foods', title: 'Nigerian Food Explorer', emoji: '🍲', description: 'Peek under the cloth and guess the food.' },
  { id: 'breakfast', title: 'Breakfast Explorer', emoji: '🍳', description: 'Serve breakfast and share it fairly.' },
  { id: 'plates', title: 'Soup and Swallow Match', emoji: '🥣', description: 'Sort them, pair them and make a plate.' },
  { id: 'origins', title: 'Food Origins', emoji: '🌽', description: 'Join each crop to the food it makes.' },
  { id: 'fishing', title: 'Go Fishing', emoji: '🐟', description: 'Catch fish, and find where animals live.' },
  { id: 'snacks', title: 'Snacks and Bakery', emoji: '🥟', description: 'Fill the trays, eat and count.' },
  { id: 'chef', title: 'Little Chef', emoji: '👩🏾‍🍳', description: 'Cut, pound and cook.' },
  { id: 'party', title: 'The Big Food Party', emoji: '🎉', description: 'A little of every game.' },
];

/* ---- food ---- */
/** `few` is said when serving it: "Two cups of pap." `one` is the picture of a single piece. */
interface Food { name: string; picture: string; fact: string; one?: string; few?: [string, string] }
const food = <K extends string>(all: Record<K, Food>) => all;
export const FOODS = food({
  jollof: { name: 'jollof rice', picture: 'jollof.webp', fact: 'Tomatoes and peppers make jollof rice red.' },
  egusi: { name: 'egusi soup', picture: 'egusi.webp', fact: 'Egusi soup is made from melon seeds.' },
  okra: { name: 'okra soup', picture: 'okra-soup.webp', fact: 'Okra soup is slippery and stretchy.' },
  greens: { name: 'vegetable soup', picture: 'efo.webp', fact: 'Vegetable soup is full of green leaves.' },
  fish: { name: 'fish stew', picture: 'fish-stew.webp', fact: 'Fish stew is made with fish, tomatoes and peppers.' },
  eba: { name: 'eba', picture: 'eba.webp', fact: 'Eba is made from garri and hot water.' },
  amala: { name: 'amala', picture: 'amala.webp', fact: 'Amala is made from yam flour.' },
  yam: { name: 'pounded yam', picture: 'fufu.webp', fact: 'We boil yam and pound it until it is smooth.' },
  akara: { name: 'akara', picture: 'akara.webp', one: 'one-akara.svg', few: ['akara', 'akara'], fact: 'Akara is made from beans.' },
  moimoi: { name: 'moi moi', picture: 'moi-moi.svg', one: 'moi-moi.svg', few: ['moi moi', 'moi moi'], fact: 'Moi moi is made from beans, and it is steamed.' },
  pap: { name: 'pap', picture: 'pap.svg', one: 'pap.svg', few: ['cup of pap', 'cups of pap'], fact: 'Pap is made from maize.' },
  bread: { name: 'bread', picture: '🍞', one: '🍞', few: ['loaf of bread', 'loaves of bread'], fact: 'Bread is made from flour. It is baked in an oven.' },
  egg: { name: 'eggs', picture: '🥚', one: '🥚', few: ['egg', 'eggs'], fact: 'Eggs come from hens.' },
  puff: { name: 'puff-puff', picture: 'puff-puff.webp', one: 'one-puff.svg', few: ['puff-puff', 'puff-puff'], fact: 'Puff-puff is soft and round. It is fried in oil.' },
  pie: { name: 'meat pie', picture: 'meat-pie.webp', one: 'one-pie.svg', few: ['meat pie', 'meat pies'], fact: 'A meat pie has meat and potatoes inside.' },
  chin: { name: 'chin chin', picture: 'chin-chin.webp', fact: 'Chin chin is small and very crunchy.' },
  suya: { name: 'suya', picture: 'suya.svg', fact: 'Suya is spicy meat on a stick.' },
  boli: { name: 'roasted plantain', picture: 'boli.svg', fact: 'Plantain is roasted over hot coals.' },
});
export type FoodId = keyof typeof FOODS;
const ALL_FOODS = Object.keys(FOODS) as FoodId[];
const SOUPS: FoodId[] = ['egusi', 'okra', 'greens', 'fish'];
const SWALLOWS: FoodId[] = ['eba', 'amala', 'yam'];
const SNACKS: FoodId[] = ['puff', 'pie', 'akara'];
const card = (id: FoodId): Card => ({ picture: FOODS[id].picture, label: capital(FOODS[id].name) });

/* ---- steps ---- */
export interface Pair { a: Card; b: Card }
export interface Bin2 { label: string; picture: string }
export interface Fish { label: string; big: boolean; right: boolean; paint: number }
export type OldStep =
  /** Choose the one that fits. The first option is the right one; they are mixed when shown. */
  | { kind: 'one'; say: string[]; done: string; options: Card[] }
  | { kind: 'shadow'; outfit: number; options: number[] }
  | { kind: 'link'; say: string; done: string; pairs: Pair[]; right: number[]; shadows: boolean }
  | { kind: 'pairs'; cards: Card[] }
  | { kind: 'peek'; food: FoodId; options: FoodId[]; grid: number }
  | { kind: 'tray'; order: { food: FoodId; n: number }[]; shelf: FoodId[] }
  | { kind: 'share'; food: FoodId; n: number; friends: number }
  | { kind: 'kinds'; say: string; bins: [Bin2, Bin2]; items: (Card & { bin: 0 | 1 })[] }
  | { kind: 'plate'; swallows: FoodId[]; soups: FoodId[]; all: boolean }
  | { kind: 'fish'; say: string; done: string; fish: Fish[]; ordered: boolean }
  | { kind: 'eat'; food: FoodId; n: number; eat: number; options: number[] }
  | { kind: 'rows'; food: FoodId; rows: number; cols: number; options: number[] | null }
  | { kind: 'pound'; times: number; by: number }
  | { kind: 'cut'; what: 'yam' | 'cake'; cuts: number }
  | { kind: 'order'; say: string; cards: Card[]; done: string; start: number[] };

/* ---- clothes ---- */
export const outfit = (n: number) => `outfit-${n}.webp`;
const PEOPLE = 10;
const WHO: { who: number; clues: string[]; not: number[] }[] = [
  { who: 3, clues: ['I wear a red cap.', 'I hold a round fan.'], not: [2, 5, 4, 1, 7] },
  { who: 9, clues: ['I wear a long hijab.', 'My clothes are light blue.'], not: [4, 6, 10, 8, 7] },
  { who: 10, clues: ['There are green leaves on my dress.', 'My bag is green too.'], not: [6, 8, 7, 9, 5] },
  { who: 8, clues: ['My dress has stripes.', 'It is red and black.'], not: [7, 3, 6, 10, 2] },
  { who: 4, clues: ['I wear a cap.', 'My arms are folded.'], not: [5, 9, 1, 2, 3] },
  { who: 6, clues: ['I wear a blue gele on my head.', 'I carry a gold bag.'], not: [7, 1, 9, 10, 8] },
  { who: 2, clues: ['I wear a big red agbada.', 'I have beads around my neck.'], not: [1, 7, 3, 5, 8] },
];

/* ---- riddles ---- */
const RIDDLES: { food: FoodId; clues: string[]; not: FoodId[] }[] = [
  { food: 'akara', clues: ['I am made from beans.', 'I am fried in oil.'], not: ['pap', 'moimoi', 'eba'] },
  { food: 'pap', clues: ['I am made from maize.', 'You drink me from a cup.'], not: ['akara', 'bread', 'jollof'] },
  { food: 'suya', clues: ['I am spicy meat.', 'I come on a stick.'], not: ['pie', 'fish', 'boli'] },
  { food: 'moimoi', clues: ['I am made from beans.', 'I am soft, and I am steamed.'], not: ['akara', 'yam', 'puff'] },
  { food: 'egusi', clues: ['I am a soup.', 'I am made from melon seeds.'], not: ['okra', 'eba', 'fish'] },
  { food: 'chin', clues: ['I am small and square.', 'I am very crunchy.'], not: ['puff', 'pap', 'bread'] },
  { food: 'boli', clues: ['I look like a big banana.', 'I am roasted over hot coals.'], not: ['suya', 'chin', 'egg'] },
];
const ODD: { say: string; done: string; odd: FoodId; same: FoodId[] }[] = [
  { say: 'Three are soups. Which one is not a soup?', done: 'Puff-puff is a snack. The others are soups.', odd: 'puff', same: ['egusi', 'okra', 'greens'] },
  { say: 'Three are snacks. Which one is not a snack?', done: 'Eba is a swallow. The others are snacks.', odd: 'eba', same: ['chin', 'puff', 'pie'] },
  { say: 'Three are swallows. Which one is not a swallow?', done: 'Jollof rice is not a swallow. We eat it with a spoon.', odd: 'jollof', same: ['eba', 'amala', 'yam'] },
];

/* ---- where food comes from ---- */
const CROPS: Pair[] = [
  { a: { picture: '🌽', label: 'Maize' }, b: { picture: 'pap.svg', label: 'Pap' } },
  { a: { picture: 'beans.webp', label: 'Beans' }, b: { picture: 'akara.webp', label: 'Akara' } },
  { a: { picture: 'yam.webp', label: 'Yam' }, b: { picture: 'fufu.webp', label: 'Pounded yam' } },
  { a: { picture: 'cassava.webp', label: 'Cassava' }, b: { picture: 'garri.webp', label: 'Garri' } },
  { a: { picture: 'cocoa.svg', label: 'Cocoa' }, b: { picture: '🍫', label: 'Chocolate' } },
  { a: { picture: 'rice.webp', label: 'Rice' }, b: { picture: 'jollof.webp', label: 'Jollof rice' } },
  { a: { picture: 'cotton.svg', label: 'Cotton' }, b: { picture: 'cloth.svg', label: 'Cloth' } },
  { a: { picture: '🥜', label: 'Groundnuts' }, b: { picture: 'groundnut-oil.webp', label: 'Oil' } },
];
const JOURNEYS: { say: string; cards: Card[]; done: string }[] = [
  {
    say: 'How does maize become pap? Put the pictures in order.', done: 'Maize grows tall. We take off the seeds, blend them and make pap.',
    cards: [{ picture: '🌱', label: 'Plant' }, { picture: '🌽', label: 'Maize' }, { picture: 'maize.webp', label: 'Seeds' }, { picture: 'pap.svg', label: 'Pap' }],
  },
  {
    say: 'How does cocoa become chocolate? Put the pictures in order.', done: 'Cocoa grows on trees in Nigeria. Its seeds make chocolate!',
    cards: [{ picture: '🌱', label: 'Plant' }, { picture: '🌳', label: 'Tree' }, { picture: 'cocoa.svg', label: 'Cocoa' }, { picture: '🍫', label: 'Chocolate' }],
  },
];
const GROUND: { say: string; bins: [Bin2, Bin2]; items: (Card & { bin: 0 | 1 })[] } = {
  say: 'Does it grow under the ground, or above the ground?',
  bins: [{ label: 'Under', picture: 'under.svg' }, { label: 'Above', picture: 'above.svg' }],
  items: [
    { picture: 'yam.webp', label: 'Yam', bin: 0 }, { picture: 'cassava.webp', label: 'Cassava', bin: 0 }, { picture: '🥜', label: 'Groundnuts', bin: 0 }, { picture: 'ginger.webp', label: 'Ginger', bin: 0 },
    { picture: '🌽', label: 'Maize', bin: 1 }, { picture: 'tomatoes.webp', label: 'Tomatoes', bin: 1 }, { picture: 'bananas.webp', label: 'Bananas', bin: 1 }, { picture: 'coconut.webp', label: 'Coconut', bin: 1 },
  ],
};
const HOMES: typeof GROUND = {
  say: 'Does it live in the river, or on the farm?',
  bins: [{ label: 'River', picture: '🌊' }, { label: 'Farm', picture: '🏡' }],
  items: [
    { picture: '🐟', label: 'Fish', bin: 0 }, { picture: '🦀', label: 'Crab', bin: 0 }, { picture: '🦐', label: 'Crayfish', bin: 0 }, { picture: '🐊', label: 'Crocodile', bin: 0 },
    { picture: '🐐', label: 'Goat', bin: 1 }, { picture: '🐓', label: 'Chicken', bin: 1 }, { picture: '🐄', label: 'Cow', bin: 1 }, { picture: '🐑', label: 'Sheep', bin: 1 },
  ],
};
const SOUP_OR_SWALLOW: typeof GROUND = {
  say: 'Is it a soup, or a swallow?',
  bins: [{ label: 'Soup', picture: 'egusi.webp' }, { label: 'Swallow', picture: 'eba.webp' }],
  items: [...SOUPS.map((id) => ({ ...card(id), bin: 0 as const })), ...SWALLOWS.map((id) => ({ ...card(id), bin: 1 as const }))],
};
const ANIMALS: { say: string; done: string; options: Card[] }[] = [
  { say: 'What does a fish use to swim?', done: 'A fish swims with its fins and its tail.', options: [{ picture: '🐟', label: 'Fins' }, { picture: '🦵🏾', label: 'Legs' }, { picture: '🦋', label: 'Wings' }] },
  { say: 'Which animal gives us eggs?', done: 'Hens lay eggs.', options: [{ picture: '🐓', label: 'Hen' }, { picture: '🐐', label: 'Goat' }, { picture: '🐟', label: 'Catfish' }] },
  { say: 'Which animal gives us milk?', done: 'Cows give us milk.', options: [{ picture: '🐄', label: 'Cow' }, { picture: '🦀', label: 'Crab' }, { picture: '🐓', label: 'Chicken' }] },
];

/* ---- building a lesson ---- */
const near = (n: number, by = 1) => shuffle([n, n + by, Math.max(0, n - by)]);
const from = <T,>(list: T[], start: number, count: number) => Array.from({ length: count }, (_, i) => list[(start + i) % list.length]);
const person = (n: number) => (n % PEOPLE) + 1;

const shadow = (n: number): OldStep => {
  const who = person(n * 3);
  return { kind: 'shadow', outfit: who, options: shuffle([who, person(who + 1), person(who + 4)]) };
};
const who = (n: number, others: number, clues: number): OldStep => {
  const { who: right, clues: all, not } = WHO[n % WHO.length];
  return { kind: 'one', say: [...all.slice(0, clues), WHO_AM_I], done: FOUND_ME, options: [right, ...not.slice(0, others)].map((i) => ({ picture: outfit(i), label: '' })) };
};
const link = (pairs: Pair[], say: string, done: string, shadows = false): OldStep => ({ kind: 'link', say, done, pairs, right: mixedUp(pairs.length), shadows });
const shadows = (n: number, count: number) => link(from([1, 9, 3, 6, 4, 8, 2, 10, 5, 7], n * 3, count).map((i) => ({ a: { picture: outfit(i), label: '' }, b: { picture: outfit(i), label: '' } })), FIND_SHADOWS, SHADOWS_DONE, true);
const crops = (n: number, count: number) => link(from(CROPS, n, count), JOIN_CROPS, CROPS_DONE);
const pairsOf = (cards: Card[]): OldStep => ({ kind: 'pairs', cards });
const people = (n: number, count: number) => pairsOf(from([1, 8, 3, 10, 9, 7, 5, 6, 2, 4], n * 3, count).map((i) => ({ picture: outfit(i), label: '' })));
const plates = (n: number, count: number) => pairsOf(from<FoodId>(['egusi', 'eba', 'okra', 'amala', 'fish', 'yam', 'greens', 'jollof'], n * 2, count).map(card));
const find = (n: number): OldStep => {
  const id = ALL_FOODS[(n * 5) % ALL_FOODS.length];
  return { kind: 'one', say: [findSay(FOODS[id].name)], done: FOODS[id].fact, options: [card(id), ...from(ALL_FOODS, n * 5 + 6, 2).map(card)] };
};
const findCrop = (n: number): OldStep => {
  const { a } = CROPS[n % CROPS.length];
  return { kind: 'one', say: [findSay(a.label.toLowerCase())], done: `${capital(a.label)}. Well done!`, options: [a, ...from(CROPS, n + 1, 2).map((p) => p.a)] };
};
const PEEKS: FoodId[] = ['jollof', 'pap', 'egusi', 'puff', 'fish', 'moimoi', 'eba', 'suya', 'okra', 'pie', 'greens', 'chin'];
const peek = (n: number, grid: number): OldStep => {
  const id = PEEKS[n % PEEKS.length];
  return { kind: 'peek', food: id, grid, options: shuffle([id, PEEKS[(n + 1) % PEEKS.length], PEEKS[(n + 4) % PEEKS.length]]) };
};
const riddle = (n: number): OldStep => {
  const { food: id, clues, not } = RIDDLES[n % RIDDLES.length];
  return { kind: 'one', say: [...clues, WHAT_AM_I], done: FOODS[id].fact, options: [id, ...not].map(card) };
};
const odd = (n: number): OldStep => {
  const { say, done, odd: id, same } = ODD[n % ODD.length];
  return { kind: 'one', say: [say], done, options: [id, ...same].map(card) };
};
const BREAKFAST: FoodId[] = ['akara', 'pap', 'bread', 'egg', 'moimoi'];
const tray = (menu: FoodId[], n: number, counts: number[], extra: number): OldStep => {
  const chosen = from(menu, n, counts.length + extra);
  return { kind: 'tray', order: counts.map((count, i) => ({ food: chosen[i], n: count })), shelf: shuffle(chosen) };
};
const share = (id: FoodId, n: number, friends: number): OldStep => ({ kind: 'share', food: id, n, friends });
const kinds = (set: typeof GROUND, n: number, each: number): OldStep => ({
  ...set, kind: 'kinds', items: shuffle(([0, 1] as const).flatMap((bin) => from(set.items.filter((i) => i.bin === bin), n, each))),
});
const plate = (n: number, swallows: number, soups: number, all = false): OldStep => ({ kind: 'plate', swallows: from(SWALLOWS, n, swallows), soups: from(SOUPS, n, soups), all });
const journey = (n: number): OldStep => ({ kind: 'order', ...JOURNEYS[n % JOURNEYS.length], start: mixedUp(4) });
const animal = (n: number): OldStep => { const { say, ...rest } = ANIMALS[n % ANIMALS.length]; return { kind: 'one', say: [say], ...rest }; };

const sized = (big: boolean): OldStep => ({
  kind: 'fish', ordered: false, say: big ? BIG_FISH : SMALL_FISH, done: big ? BIG_DONE : SMALL_DONE,
  fish: shuffle([true, true, true, false, false, false]).map((b, i) => ({ label: '', big: b, right: b === big, paint: i % 4 })),
});
/** Numbered fish. The right ones are caught in the order given. */
const numbered = (say: string, done: string, right: number[], wrong: number[], ordered = right.length > 1): OldStep => ({
  kind: 'fish', ordered, say, done,
  fish: shuffle([...right.map((n) => ({ n, right: true })), ...wrong.map((n) => ({ n, right: false }))]).map(({ n, right: r }, i) => ({ label: String(n), big: true, right: r, paint: i % 4 })),
});
const oneFish = (n: number) => numbered(catchSay(n), numberSay(n), [n], [n + 1, n - 1, n + 3, n - 2]);
const oneMore = (n: number) => numbered(moreSay(n), moreDone(n), [n + 1], [n, n - 1, n + 2, n + 10, n + 3]);
const eat = (id: FoodId, n: number, k: number): OldStep => ({ kind: 'eat', food: id, n, eat: k, options: near(n - k) });
const rows = (id: FoodId, r: number, c: number, ask = true): OldStep => ({ kind: 'rows', food: id, rows: r, cols: c, options: ask ? shuffle([r * c, r * c + c, r * c - 1]) : null });
const pound = (times: number, by = 1): OldStep => ({ kind: 'pound', times, by });
const cut = (what: 'yam' | 'cake', cuts: number): OldStep => ({ kind: 'cut', what, cuts });
const POUNDED: { say: string; cards: Card[]; done: string } = {
  say: 'How do we make pounded yam? Put the pictures in order.', done: 'We cut the yam, boil it, pound it and eat it.',
  cards: [{ picture: 'yam.webp', label: 'Cut' }, { picture: '♨️', label: 'Boil' }, { picture: 'mortar.svg', label: 'Pound' }, { picture: 'fufu.webp', label: 'Eat' }],
};

export function buildOld(game: OldId, level: Level, visit: number): OldStep[] {
  const v = visit;
  const snack = (n: number) => SNACKS[(v + n) % SNACKS.length];
  const at = <T,>(a: T, b: T, c: T) => [a, b, c][level];
  switch (game) {
    case 'clothes': return at(
      () => [shadow(v), who(v, 2, 1), shadow(v + 1), people(v, 2), shadow(v + 2)],
      () => [shadows(v, 3), who(v + 1, 3, 2), people(v, 4), who(v + 4, 3, 2), shadows(v + 1, 3)],
      () => [who(v, 5, 2), shadows(v, 4), who(v + 2, 5, 2), people(v, 6), who(v + 4, 5, 2)],
    )();
    case 'foods': return at(
      () => [find(v), peek(v * 2, 2), find(v + 1), peek(v * 2 + 1, 2), find(v + 2)],
      () => [peek(v * 3, 3), odd(v), peek(v * 3 + 1, 3), riddle(v), peek(v * 3 + 2, 3)],
      () => [riddle(v), peek(v * 2, 4), odd(v), riddle(v + 3), peek(v * 2 + 1, 4)],
    )();
    case 'breakfast': return at(
      () => [tray(BREAKFAST, v, [2], 1), share('akara', 2, 2), tray(BREAKFAST, v + 1, [1, 2], 0), share('egg', 4, 2), tray(BREAKFAST, v + 3, [3], 1)],
      () => [tray(BREAKFAST, v, [2, 3], 1), share('akara', 6, 3), tray(BREAKFAST, v + 2, [1, 3, 2], 0), share('moimoi', 8, 2 + (v % 2) * 2), tray(BREAKFAST, v + 1, [4, 2], 1)],
      () => [tray(BREAKFAST, v, [3, 2, 4], 1), share('akara', 12, 3 + (v % 2)), tray(BREAKFAST, v + 2, [2, 5, 1], 1), share('puff', 9, 3), share('egg', 10, 2)],
    )();
    case 'plates': return at(
      () => [kinds(SOUP_OR_SWALLOW, v, 2), plate(v, 2, 2), plates(v, 2), kinds(SOUP_OR_SWALLOW, v + 1, 3), plate(v + 1, 3, 3)],
      () => [kinds(SOUP_OR_SWALLOW, v, 3), plates(v, 4), plate(v, 3, 4), odd(v * 2), plates(v + 1, 4)],
      () => [plate(v, 2, 2, true), plates(v, 6), odd(v), plate(v + 1, 3, 2, true)],
    )();
    case 'origins': return at(
      () => [findCrop(v), crops(v, 2), findCrop(v + 3), crops(v + 2, 2), crops(v + 4, 3)],
      () => [crops(v, 3), kinds(GROUND, v, 2), journey(v), crops(v + 3, 3), kinds(GROUND, v + 2, 2)],
      () => [crops(v, 4), journey(v), kinds(GROUND, v, 4), crops(v + 4, 4), journey(v + 1)],
    )();
    case 'fishing': return at(
      () => [sized(true), kinds(HOMES, v, 2), oneFish(3 + (v % 3)), sized(false), kinds(HOMES, v + 2, 2)],
      () => [numbered(IN_ORDER, IN_ORDER_DONE, [1, 2, 3, 4, 5].map((n) => n + (v % 2) * 5), []), oneFish(12 + (v % 5)), kinds(HOMES, v, 3), animal(v), numbered(IN_ORDER, IN_ORDER_DONE, [1, 2, 3, 4, 5, 6].map((n) => n + 6 + (v % 3)), [])],
      () => [oneMore(14 + (v % 5)), numbered(TENS_ORDER, TENS_DONE, [10, 20, 30, 40, 50], [15]), animal(v), oneMore(29 + (v % 3) * 10), numbered(TWOS_ORDER, TWOS_DONE, [2, 4, 6, 8, 10], [5])],
    )();
    case 'snacks': return at(
      () => [eat(snack(0), 3 + (v % 2), 1), rows(snack(1), 2, 2, false), tray(SNACKS, v, [2], 1), eat(snack(2), 5, 1 + (v % 2)), rows(snack(0), 2, 3, false)],
      () => [eat(snack(0), 6 + (v % 2), 2), rows(snack(1), 2, 3 + (v % 2)), tray(SNACKS, v, [3, 4], 1), eat(snack(2), 9, 3 + (v % 3)), rows(snack(0), 2, 5)],
      () => [rows(snack(0), 3, 4 + (v % 2)), eat(snack(1), 12, 4 + (v % 3)), rows(snack(2), 4, 5), eat(snack(0), 15, 6 + (v % 3)), rows(snack(1), 5, 2 + (v % 2))],
    )();
    case 'chef': return at(
      () => [cut('yam', 2), pound(5), cut('cake', 1), pound(8)],
      () => [cut('yam', 4), pound(10), { kind: 'order', ...POUNDED, start: mixedUp(4) }, cut('cake', 2)],
      () => [cut('cake', 2), pound(10, v % 2 ? 2 : 5), { kind: 'order', ...POUNDED, start: mixedUp(4) }, cut('cake', 4), pound(5, 10)],
    )();
    case 'party': {
      const all: OldId[] = ['foods', 'fishing', 'clothes', 'breakfast', 'snacks', 'plates', 'chef', 'origins'];
      return from(all, v * 5, 5).map((id, i) => buildOld(id, level, v + i)[(v + i) % 4]);
    }
  }
}

/* ---- what Aunty Ada says ---- */
export const WHO_AM_I = 'Who am I?';
export const WHAT_AM_I = 'What am I?';
export const FOUND_ME = 'Yes, you found me!';
export const WHOSE_SHADOW = 'Whose shadow is this?';
export const SHADOW_DONE = 'The shadow fits!';
export const FIND_SHADOWS = 'Join each person to their shadow.';
export const SHADOWS_DONE = 'Every shadow is home!';
export const JOIN_CROPS = 'What do we make from each one? Join them.';
export const CROPS_DONE = 'So much food comes from the farm!';
export const PAIRS = 'Turn over two cards. Find the ones that match.';
export const PAIRS_DONE = 'You found all the pairs!';
export const findSay = (name: string) => `Find the ${name}.`;
export const nameSay = (id: FoodId) => `${capital(FOODS[id].name)}.`;
export const PEEK = 'What is under the cloth? Tap to peek!';
export const ORDER = 'Please may I have this?';
export const amount = (id: FoodId, n: number) => `${capital(word(n))} ${FOODS[id].few![n === 1 ? 0 : 1]}.`;
export const THAT_IS_ENOUGH = 'That is enough. Thank you!';
export const NOT_ASKED = 'I did not ask for that one.';
export const ORDER_DONE = 'That is just what I asked for. Thank you!';
export const shareSay = (id: FoodId, friends: number) => `Share the ${FOODS[id].few![1]} with ${word(friends)} friends. Be fair!`;
export const TAP_FRIEND = 'Who gets this one? Tap a friend.';
export const NOT_FAIR = 'That is not fair yet. Tap a plate to take one back.';
export const shared = (id: FoodId, n: number) => `That is fair! Everyone has ${word(n)} ${FOODS[id].few![n === 1 ? 0 : 1]}.`;
export const SORTED_KINDS = 'You put them all in the right place.';
export const labelSay = (label: string) => `${capital(label)}.`;
export const PLATE = 'Choose a swallow and a soup.';
export const PLATE_DONE = 'What a lovely plate of food!';
export const EVERY_PLATE = 'How many different plates can you make? Find them all!';
export const SAME_PLATE = 'You made that one already. Try another.';
export const everyDone = (a: number, b: number) => `${capital(word(a))} swallows and ${word(b)} soups make ${word(a * b)} different plates!`;
export const BIG_FISH = 'Catch the big fish!';
export const SMALL_FISH = 'Catch the small fish!';
export const BIG_DONE = 'You caught all the big fish.';
export const SMALL_DONE = 'You caught all the small fish.';
export const catchSay = (n: number) => `Catch fish number ${word(n)}.`;
export const IN_ORDER = 'Catch the fish in order. Start with the smallest number.';
export const IN_ORDER_DONE = 'You counted them in order!';
export const TENS_ORDER = 'Catch the fish and count in tens.';
export const TENS_DONE = 'Ten, twenty, thirty, forty, fifty!';
export const TWOS_ORDER = 'Catch the fish and count in twos.';
export const TWOS_DONE = 'Two, four, six, eight, ten!';
export const moreSay = (n: number) => `Catch the number that is one more than ${number(n)}.`;
export const moreDone = (n: number) => `One more than ${number(n)} is ${number(n + 1)}.`;
export const eatSay = (id: FoodId, n: number, k: number) => `Here ${n === 1 ? 'is' : 'are'} ${word(n)} ${FOODS[id].few![1]}. Eat ${word(k)}!`;
export const HOW_MANY_LEFT = 'How many are left?';
export const eaten = (n: number, k: number) => `${capital(word(n))} take away ${word(k)} leaves ${word(n - k)}.`;
export const FILL_TRAY = 'Fill the tray, row by row.';
export const ROWS_ASK = 'How many are on the tray?';
export const TRAY_FULL = 'The tray is full!';
export const rowsDone = (r: number, c: number) => `${capital(word(r))} rows of ${word(c)} make ${number(r * c)}.`;
export const POUND = 'Pound the yam! Let us count.';
export const poundBy = (by: number) => `Pound the yam! Count in ${{ 2: 'twos', 5: 'fives', 10: 'tens' }[by]}.`;
export const POUND_DONE = 'The pounded yam is smooth!';
export const CUT_YAM = 'Cut the yam. Rub along each line!';
export const yamDone = (n: number) => `${capital(word(n))} pieces of yam! Only a grown-up uses a real knife.`;
export const CAKE: Record<number, { say: string; done: string }> = {
  1: { say: 'Cut the cake in half.', done: 'Two halves make one whole cake.' },
  2: { say: 'Cut the cake into four equal pieces.', done: 'Four quarters make one whole cake.' },
  4: { say: 'Cut the cake into eight equal pieces.', done: 'Eight equal pieces! Each one is called an eighth.' },
};

export const TAKE_HOME_OLD: Record<OldId, [string, string, string]> = {
  clothes: ['Make a shadow on the wall with your hands.', 'Describe someone at home, and let the others guess who.', 'Draw the clothes you wear on a special day.'],
  foods: ['Say the name of the food on your plate today.', 'Close your eyes, smell your food and guess what it is.', 'Make up a riddle about your favourite food.'],
  breakfast: ['Put one spoon next to each plate.', 'Share something with someone, so that you both have the same.', 'Help to set the table. How many cups do you need?'],
  plates: ['Ask what soup you will eat this week.', 'Name two soups that you like.', 'Choose three shirts and two trousers. How many ways can you wear them?'],
  origins: ['Find a food at home that grows on a farm.', 'Ask a grown-up to show you garri before it is cooked.', 'Plant a bean in a cup, and water it every day.'],
  fishing: ['Find something big and something small.', 'Look for numbers around your home.', 'Count in twos while you climb the stairs.'],
  snacks: ['Count the bites as you eat a snack.', 'Put bottle tops in rows, and count them.', 'Find something in rows, like eggs in a crate. How many are there?'],
  chef: ['Clap ten times, and count each clap.', 'Ask a grown-up to cut bread into two halves.', 'Fold a paper to make four equal parts.'],
  party: ['Tell someone at home about your favourite game.', 'Teach someone at home a game that you learned today.', 'Plan a party meal, and draw it.'],
};

/** Every sentence a step can say. */
export function linesOf(s: OldStep): string[] {
  switch (s.kind) {
    case 'one': return [...s.say, s.done];
    case 'shadow': return [WHOSE_SHADOW, SHADOW_DONE];
    case 'link': return [s.say, s.done, ...s.pairs.flatMap(({ b }) => (b.label ? [labelSay(b.label)] : []))];
    case 'pairs': return [PAIRS, PAIRS_DONE, ...s.cards.flatMap(({ label }) => (label ? [labelSay(label)] : []))];
    case 'peek': return [PEEK, FOODS[s.food].fact];
    case 'tray': return [ORDER, THAT_IS_ENOUGH, NOT_ASKED, ORDER_DONE, ...s.order.flatMap(({ food: id, n }) => [amount(id, n), ...Array.from({ length: n }, (_, i) => countSay(i + 1))])];
    case 'share': return [shareSay(s.food, s.friends), TAP_FRIEND, NOT_FAIR, shared(s.food, s.n / s.friends)];
    case 'kinds': return [s.say, SORTED_KINDS, ...s.items.map((i) => labelSay(i.label))];
    case 'plate': return [s.all ? EVERY_PLATE : PLATE, SAME_PLATE, s.all ? everyDone(s.swallows.length, s.soups.length) : PLATE_DONE, ...[...s.swallows, ...s.soups].map(nameSay)];
    case 'fish': return [s.say, s.done, ...s.fish.map((f) => (f.label ? numberSay(Number(f.label)) : countSay(1)))];
    case 'eat': return [eatSay(s.food, s.n, s.eat), HOW_MANY_LEFT, eaten(s.n, s.eat)];
    case 'rows': return [FILL_TRAY, ROWS_ASK, s.options ? rowsDone(s.rows, s.cols) : TRAY_FULL, ...Array.from({ length: s.rows }, (_, i) => numberSay((i + 1) * s.cols))];
    case 'pound': return [s.by === 1 ? POUND : poundBy(s.by), POUND_DONE, ...Array.from({ length: s.times }, (_, i) => numberSay((i + 1) * s.by))];
    case 'cut': return s.what === 'yam' ? [CUT_YAM, yamDone(s.cuts + 1)] : [CAKE[s.cuts].say, CAKE[s.cuts].done];
    case 'order': return [s.say, s.done];
  }
}

export function oldLines(): string[] {
  const lines = new Set<string>([...Object.values(TAKE_HOME_OLD).flat(), ...Array.from({ length: 20 }, (_, i) => countSay(i + 1))]);
  for (let visit = 0; visit < 120; visit++) {
    for (const level of [0, 1, 2] as Level[]) {
      for (const { id } of OLD_GAMES) for (const step of buildOld(id, level, visit)) linesOf(step).forEach((line) => lines.add(line));
    }
  }
  return [...lines];
}
