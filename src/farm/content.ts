// Everything Green Farm teaches. Every spoken sentence is here, so run tools/school-voice.py after a change.
import { countSay, word } from '../school/content.ts';
import type { Level } from '../school/content.ts';
import { capital, mixedUp, shuffle } from '../market/goods.ts';
import type { Card } from '../market/goods.ts';
import { linesOf as sharedLines } from '../market/old.ts';
import type { OldStep, Pair } from '../market/old.ts';

export type FarmId = 'plant' | 'ripe' | 'tree' | 'inside' | 'grow' | 'pull' | 'goat' | 'animals';

/** `crop` is what stands in the plot when the child has played the game a few times. */
export const FARM_GAMES: { id: FarmId; title: string; emoji: string; description: string; crop: string }[] = [
  { id: 'plant', title: 'Plant a Seed', emoji: '🌱', description: 'Dig, sow and water.', crop: 'maize.webp' },
  { id: 'ripe', title: 'Ripe and Ready', emoji: '🥭', description: 'Pick the right fruit.', crop: 'mango-tree.svg' },
  { id: 'tree', title: 'Shake the Tree', emoji: '🌳', description: 'Count what falls down.', crop: 'orange-tree.svg' },
  { id: 'inside', title: 'Inside the Fruit', emoji: '🍉', description: 'Cut it open and see.', crop: 'melon-vine.svg' },
  { id: 'grow', title: 'Where Do Fruits Grow?', emoji: '🌴', description: 'On a tree, or on the ground?', crop: 'palm-tree.svg' },
  { id: 'pull', title: 'Pull Them Up', emoji: '🥕', description: 'Which one is the longest?', crop: 'carrot.webp' },
  { id: 'goat', title: 'Take the Goat Home', emoji: '🐐', description: 'Find the way past the bushes.', crop: 'pineapple-plant.svg' },
  { id: 'animals', title: 'Farm Animals', emoji: '🐓', description: 'Feed them and meet their babies.', crop: 'banana-plant.svg' },
];

const pic = (file: string) => `farm/${file}`;
const art = (file: string, label: string): Card => ({ picture: pic(file), label });

/* ---- fruit ---- */
interface Fruit { name: string; inside?: string; seeds?: string; look: string; clues: [string, string] }
const fruits = <K extends string>(all: Record<K, Fruit>) => all;
export const FRUITS = fruits({
  mango: { name: 'mango', inside: 'mango-in.svg', look: 'A mango has one big, flat seed.', clues: ['I am sweet and yellow inside.', 'I have one big, flat seed.'] },
  orange: { name: 'orange', inside: 'orange-in.svg', look: 'An orange is made of juicy pieces.', clues: ['I am round and juicy.', 'You can share my pieces.'] },
  watermelon: { name: 'watermelon', inside: 'watermelon-in.svg', look: 'A watermelon is red inside, and full of water.', clues: ['I am green outside and red inside.', 'I am big and heavy.'] },
  coconut: { name: 'coconut', inside: 'coconut-in.svg', look: 'A coconut has white flesh, and water to drink.', clues: ['My shell is very hard.', 'I have water inside me.'] },
  pawpaw: { name: 'pawpaw', inside: 'pawpaw-in.svg', look: 'A pawpaw has many small black seeds.', clues: ['I am orange inside.', 'I have many small black seeds.'] },
  guava: { name: 'guava', inside: 'guava-in.svg', look: 'This guava is pink inside, with tiny seeds.', clues: ['I am green outside.', 'I am pink inside, with tiny seeds.'] },
  avocado: { name: 'avocado', inside: 'avocado-in.svg', look: 'An avocado has one big, round seed.', clues: ['I am soft and green inside.', 'I have one big, round seed.'] },
  'star-apple': { name: 'star apple', inside: 'star-apple-in.svg', look: 'Look, the seeds of a star apple make a star!', clues: ['My seeds make a star.', 'I am orange, and a little sticky.'] },
  cashew: { name: 'cashew', look: 'The cashew nut grows outside the fruit.', clues: ['I am a fruit with a nut.', 'My nut hangs under me.'] },
  'african-pear': { name: 'African pear', look: 'We eat African pear with maize.', clues: ['I am dark purple outside.', 'You can eat me with maize.'] },
});
export type FruitId = keyof typeof FRUITS;
const CUT: FruitId[] = ['watermelon', 'pawpaw', 'orange', 'mango', 'coconut', 'guava', 'star-apple', 'avocado'];
const RIDDLES: { fruit: FruitId; not: FruitId[] }[] = [
  { fruit: 'watermelon', not: ['mango', 'coconut', 'guava'] }, { fruit: 'coconut', not: ['orange', 'pawpaw', 'african-pear'] },
  { fruit: 'cashew', not: ['mango', 'guava', 'orange'] }, { fruit: 'african-pear', not: ['cashew', 'watermelon', 'mango'] },
  { fruit: 'star-apple', not: ['coconut', 'avocado', 'guava'] }, { fruit: 'pawpaw', not: ['watermelon', 'coconut', 'african-pear'] },
  { fruit: 'mango', not: ['watermelon', 'pawpaw', 'coconut'] },
];
const fruitCard = (id: FruitId): Card => art(`${id}.svg`, capital(FRUITS[id].name));

/* ---- ripe or not yet ---- */
/** Pictures and words for a fruit that changes colour. The first colour is the ripe one. */
export const RIPENS = {
  mango: { many: 'mangoes', files: ['mango.svg', 'mango-green.svg'], colours: ['yellow', 'green'] },
  tomato: { many: 'tomatoes', files: ['tomato.svg', 'tomato-green.svg'], colours: ['red', 'green'] },
  pawpaw: { many: 'pawpaws', files: ['pawpaw.svg', 'pawpaw-green.svg'], colours: ['yellow', 'green'] },
  banana: { many: 'bananas', files: ['banana.svg', 'banana-green.svg'], colours: ['yellow', 'green'] },
};
export type RipenId = keyof typeof RIPENS;
const RIPEN = Object.keys(RIPENS) as RipenId[];
export interface Rule { colour: 0 | 1; big?: boolean }
export interface OnTree { colour: 0 | 1; big: boolean }

/* ---- where they grow ---- */
export const SPOTS = {
  tree: { label: 'On a tree', picture: pic('tree.svg') },
  ground: { label: 'On the ground', picture: pic('stage-2.svg') },
  under: { label: 'Under the ground', picture: 'under.svg' },
};
export type Spot = keyof typeof SPOTS;
export interface Grows extends Card { spot: Spot; say: string }
const grows = (picture: string, label: string, spot: Spot, many = false): Grows => ({
  picture, label, spot, say: `${label} ${many ? 'grow' : 'grows'} ${SPOTS[spot].label.toLowerCase()}.`,
});
const PLACES: Grows[] = [
  grows(pic('mango.svg'), 'Mangoes', 'tree', true), grows(pic('watermelon.svg'), 'Watermelon', 'ground'), grows('yam.webp', 'Yam', 'under'),
  grows(pic('orange.svg'), 'Oranges', 'tree', true), grows(pic('pineapple.webp'), 'Pineapple', 'ground'), grows(pic('groundnuts.webp'), 'Groundnuts', 'under', true),
  grows(pic('coconut.svg'), 'Coconuts', 'tree', true), grows(pic('leaf.webp'), 'Lettuce', 'ground'), grows(pic('carrot.webp'), 'Carrots', 'under', true),
  grows(pic('guava.svg'), 'Guavas', 'tree', true), grows(pic('potato.webp'), 'Potatoes', 'under', true),
  grows(pic('cashew.svg'), 'Cashews', 'tree', true), grows('ginger.webp', 'Ginger', 'under'),
];
const PLANTS: Pair[] = [
  { a: art('coconut.svg', 'Coconut'), b: art('palm-tree.svg', 'Palm tree') },
  { a: art('watermelon.svg', 'Watermelon'), b: art('melon-vine.svg', 'Vine') },
  { a: art('mango.svg', 'Mango'), b: art('mango-tree.svg', 'Mango tree') },
  { a: art('banana.svg', 'Bananas'), b: art('banana-plant.svg', 'Banana plant') },
  { a: art('pineapple.webp', 'Pineapple'), b: art('pineapple-plant.svg', 'Pineapple plant') },
];

/* ---- animals ---- */
export const ANIMALS = {
  goat: { name: 'goat', many: 'goats', file: 'goat.webp', legs: 4 }, cow: { name: 'cow', many: 'cows', file: 'cow.webp', legs: 4 },
  sheep: { name: 'sheep', many: 'sheep', file: 'sheep.webp', legs: 4 }, rooster: { name: 'rooster', many: 'roosters', file: 'rooster.webp', legs: 2 },
  duck: { name: 'duck', many: 'ducks', file: 'duck.webp', legs: 2 }, dog: { name: 'dog', many: 'dogs', file: 'dog.webp', legs: 4 },
  rabbit: { name: 'rabbit', many: 'rabbits', file: 'rabbit.webp', legs: 4 },
};
export type AnimalId = keyof typeof ANIMALS;
export const FEEDS = {
  leaf: { file: 'leaf.webp', name: 'leaves', few: ['leaf', 'leaves'] },
  bone: { file: 'bone.webp', name: 'bones', few: ['bone', 'bones'] },
  maize: { file: 'maize.webp', name: 'maize', few: ['maize cob', 'maize cobs'] },
  carrot: { file: 'carrot.webp', name: 'carrots', few: ['carrot', 'carrots'] },
  shoe: { file: 'shoe.webp', name: 'a shoe', few: ['shoe', 'shoes'] },
};
export type FeedId = keyof typeof FEEDS;
export interface Hungry { animal: AnimalId; feed: FeedId; n: number }
const MEALS: { animal: AnimalId; feed: FeedId }[] = [
  { animal: 'goat', feed: 'leaf' }, { animal: 'dog', feed: 'bone' }, { animal: 'rooster', feed: 'maize' }, { animal: 'rabbit', feed: 'carrot' },
];
const BABIES: Pair[] = [
  { a: art('chicken.webp', 'Hen'), b: art('chick.webp', 'Chick') }, { a: art('goat.webp', 'Goat'), b: art('kid.webp', 'Kid') },
  { a: art('cow.webp', 'Cow'), b: art('calf.webp', 'Calf') }, { a: art('dog.webp', 'Dog'), b: art('puppy.webp', 'Puppy') },
  { a: art('sheep.webp', 'Sheep'), b: art('lamb.webp', 'Lamb') }, { a: art('duck.webp', 'Duck'), b: art('duckling.webp', 'Duckling') },
];
const WHO: { clues: string[]; done: string; options: Card[] }[] = [
  { clues: ['I wake everyone up in the morning.', 'I have a red comb on my head.'], done: 'The rooster crows when the sun comes up.', options: [art('rooster.webp', 'Rooster'), art('sheep.webp', 'Sheep'), art('goat.webp', 'Goat'), art('dog.webp', 'Dog')] },
  { clues: ['I eat grass all day.', 'I give you milk.'], done: 'Cows eat grass, and they give us milk.', options: [art('cow.webp', 'Cow'), art('duck.webp', 'Duck'), art('dog.webp', 'Dog'), art('rooster.webp', 'Rooster')] },
  { clues: ['I love to swim.', 'My feet help me to paddle.'], done: 'Ducks swim with their webbed feet.', options: [art('duck.webp', 'Duck'), art('goat.webp', 'Goat'), art('cow.webp', 'Cow'), art('rooster.webp', 'Rooster')] },
  { clues: ['I have two horns and a little beard.', 'I love to eat leaves.'], done: 'Goats eat leaves, and they are good at climbing.', options: [art('goat.webp', 'Goat'), art('chicken.webp', 'Hen'), art('dog.webp', 'Dog'), art('duck.webp', 'Duck')] },
  { clues: ['I guard the farm at night.', 'I wag my tail when I am happy.'], done: 'Dogs help to keep the farm safe.', options: [art('dog.webp', 'Dog'), art('cow.webp', 'Cow'), art('chicken.webp', 'Hen'), art('sheep.webp', 'Sheep')] },
];

/* ---- two baskets ---- */
type Kinds = Omit<Extract<OldStep, { kind: 'kinds' }>, 'kind'>;
const NEEDS: Kinds = {
  say: 'Does a plant need it to grow?',
  bins: [{ label: 'Yes', picture: pic('stage-1.svg') }, { label: 'No', picture: '🚫' }],
  items: [
    { ...art('water.webp', 'Water'), bin: 0 }, { ...art('sun.webp', 'Sunlight'), bin: 0 }, { ...art('soil.svg', 'Soil'), bin: 0 }, { ...art('air.svg', 'Air'), bin: 0 },
    { ...art('shoe.webp', 'Shoe'), bin: 1 }, { ...art('teddy.webp', 'Teddy'), bin: 1 }, { ...art('paint.webp', 'Paint'), bin: 1 }, { ...art('stone.webp', 'Stone'), bin: 1 },
  ],
};
const PARTS: Kinds = {
  say: 'Do we eat the root, or the fruit?',
  bins: [{ label: 'Root', picture: 'under.svg' }, { label: 'Fruit', picture: 'above.svg' }],
  items: [
    { ...art('carrot.webp', 'Carrot'), bin: 0 }, { picture: 'cassava.webp', label: 'Cassava', bin: 0 }, { picture: 'yam.webp', label: 'Yam', bin: 0 },
    { ...art('tomato.svg', 'Tomatoes'), bin: 1 }, { ...art('garden-egg.svg', 'Garden egg'), bin: 1 }, { ...art('pawpaw.svg', 'Pawpaw'), bin: 1 },
  ],
};
const LEGS: Kinds = {
  say: 'Does it have two legs, or four legs?',
  bins: [{ label: 'Two', picture: pic('rooster.webp') }, { label: 'Four', picture: pic('goat.webp') }],
  items: [
    { ...art('duck.webp', 'Duck'), bin: 0 }, { ...art('chick.webp', 'Chick'), bin: 0 }, { ...art('rooster.webp', 'Rooster'), bin: 0 },
    { ...art('cow.webp', 'Cow'), bin: 1 }, { ...art('dog.webp', 'Dog'), bin: 1 }, { ...art('rabbit.webp', 'Rabbit'), bin: 1 }, { ...art('sheep.webp', 'Sheep'), bin: 1 },
  ],
};

/* ---- the way home ---- */
export type Way = 'up' | 'down' | 'left' | 'right';
/** S is the goat, H is home and # is a bush. The first set is easy, the last is hard. */
const MAPS = {
  easy: ['S..... ####.. ...... .##.#. H...#.', '...S.. .###.. .#.... .#.##. H....#', 'S.#... #.#.#. #...#. ###.#. ....#H'],
  mazes: ['S.#... #...#. ##.#.. .#..#. ...#.H', 'S#.... .#.##. .#.#.. ...#.# .#...H', '..S#.. .#.#.# .#...# .##.#. H..#..', 'H.#... #...#. ##.#.. ...#.# S#....'],
  plans: ['#..... .S..#. ##.... #..#H. ......', '..#... .S.... .#.#.. ....H# .#....', '....#. .#H... .#..#. ...#.S .#....', '...... .H.#.. .#.#.. ....S. ..#...'],
  hard: ['S.#... #...#. .##.#. ...##. .#...H', 'S..#.. ##.#.# H#...# .###.. ......', '#...#. S.#... .#.##. .#...# ...#.H'],
};

/* ---- steps ---- */
export type RootId = 'carrot' | 'yam' | 'cassava';
export type FarmStep =
  | Extract<OldStep, { kind: 'one' | 'link' | 'kinds' | 'order' | 'pairs' }>
  /** Dig the holes, drop in the seeds, then water them. */
  | { kind: 'plot'; n: number }
  /** How tall the plant was each day. */
  | { kind: 'chart'; heights: number[]; ask: 'day' | 'grew'; at: number; options: number[] }
  | { kind: 'ripe'; fruit: RipenId; onTree: OnTree[]; rules: Rule[] }
  | { kind: 'shake'; fruit: FruitId; n: number; options: number[] }
  | { kind: 'add'; fruit: FruitId; a: number; b: number; options: number[] }
  | { kind: 'hide'; fruit: FruitId; total: number; hidden: number; options: number[] }
  /** Guess first, when there are guesses; then cut and see. */
  | { kind: 'slice'; fruit: FruitId; guess: FruitId[] | null }
  | { kind: 'place'; spots: Spot[]; items: Grows[] }
  | { kind: 'pull'; root: RootId; sizes: number[]; ask: 'longest' | 'shortest' | 'order' }
  | { kind: 'measure'; root: RootId; sizes: [number, number] | [number]; options: number[] }
  | { kind: 'path'; emoji: string; goal: string; stroke: string; say: string }
  | { kind: 'maze'; map: string[]; plan: boolean }
  | { kind: 'feed'; hungry: Hungry[]; shelf: FeedId[] }
  | { kind: 'legs'; animals: AnimalId[]; options: number[] };

const PATHS: Extract<FarmStep, { kind: 'path' }>[] = [
  { kind: 'path', emoji: '🐐', goal: '🛖', stroke: 'M12 30C40 30 26 74 52 74S70 40 88 40', say: 'Walk the goat home along the path.' },
  { kind: 'path', emoji: '🐥', goal: '🐓', stroke: 'M12 60C22 20 36 20 46 60S70 96 88 34', say: 'Help the chick find its mother.' },
  { kind: 'path', emoji: '🚜', goal: '🌽', stroke: 'M14 20H80V50H20V80H86', say: 'Drive the tractor to the maize.' },
  { kind: 'path', emoji: '🐄', goal: '💧', stroke: 'M14 82L34 22L54 78L74 24L88 50', say: 'Take the cow to drink some water.' },
  { kind: 'path', emoji: '🐝', goal: '🌻', stroke: 'M12 50C12 10 56 14 50 46S20 84 54 86S88 60 86 34', say: 'Help the bee fly to the flower.' },
  { kind: 'path', emoji: '🐇', goal: '🥕', stroke: 'M12 72C20 40 32 40 38 72C44 40 56 40 62 72C68 40 80 40 88 72', say: 'Help the rabbit hop to the carrot.' },
];

/* ---- building a lesson ---- */
const from = <T,>(list: T[], start: number, count: number) => Array.from({ length: count }, (_, i) => list[(start + i) % list.length]);
const near = (n: number, by = 1) => shuffle([n, n + by, n - by > 0 ? n - by : n + 2 * by]);

const plot = (n: number): FarmStep => ({ kind: 'plot', n });
const chart = (n: number, ask: 'day' | 'grew'): FarmStep => {
  const heights = from([[1, 2, 4, 5], [2, 3, 5, 8], [1, 3, 4, 7], [2, 4, 6, 9]], n, 1)[0];
  const at = ask === 'day' ? 1 + (n % 3) : 1 + ((n + 1) % 3);
  return { kind: 'chart', heights, ask, at, options: near(ask === 'day' ? heights[at] : heights[at] - heights[at - 1]) };
};
const kinds = (set: Kinds, n: number, each: number): FarmStep => ({
  ...set, kind: 'kinds', items: shuffle(([0, 1] as const).flatMap((bin) => from(set.items.filter((i) => i.bin === bin), n, each))),
});
const link = (pairs: Pair[], n: number, count: number, say: string, done: string): FarmStep => ({ kind: 'link', say, done, pairs: from(pairs, n, count), right: mixedUp(count), shadows: false });
const seedlings: FarmStep = {
  kind: 'order', say: 'How does a seed grow? Put the pictures in order.', done: 'First a seed, then a little shoot, then a plant, then food to eat!', start: [],
  cards: [art('seed.svg', 'Seed'), art('stage-1.svg', 'Shoot'), art('stage-2.svg', 'Plant'), art('maize.webp', 'Maize')],
};
const ripening: FarmStep = {
  kind: 'order', say: 'How does a mango grow? Put the pictures in order.', done: 'A flower becomes a tiny mango. It grows big, and then it turns yellow.', start: [],
  cards: [art('mango-flower.svg', 'Flower'), art('mango-baby.svg', 'Tiny'), art('mango-green.svg', 'Green'), art('mango.svg', 'Ripe')],
};
const inOrder = (step: FarmStep): FarmStep => (step.kind === 'order' ? { ...step, start: mixedUp(step.cards.length) } : step);
const need = (n: number): FarmStep => {
  const [a, b] = n % 2 ? ['sun.webp', 'Sunlight'] : ['water.webp', 'Water'];
  return {
    kind: 'one', say: [n % 2 ? PLANT_LIGHT : PLANT_THIRSTY], done: n % 2 ? PLANT_LIGHT_DONE : PLANT_THIRSTY_DONE,
    options: [art(a, b), ...(n % 2 ? [art('teddy.webp', 'Teddy'), art('stone.webp', 'Stone')] : [art('shoe.webp', 'Shoe'), art('paint.webp', 'Paint')])],
  };
};
/** A tree with `each` fruit of every kind the rules speak of, and a few that no rule wants. */
const ripe = (n: number, each: number, rules: Rule[], sizes: boolean): FarmStep => {
  const onTree: OnTree[] = [];
  for (const colour of [0, 1] as const) {
    for (const big of sizes ? [true, false] : [true]) onTree.push(...Array.from({ length: each }, () => ({ colour, big })));
  }
  return { kind: 'ripe', fruit: RIPEN[n % RIPEN.length], onTree: shuffle(onTree), rules };
};
const COLOURS: { say: string; done: string; options: Card[] }[] = [
  { say: 'Which fruit is purple?', done: 'African pear is purple. We eat it with maize.', options: [fruitCard('african-pear'), fruitCard('orange'), fruitCard('watermelon')] },
  { say: 'Which fruit is green?', done: 'A guava is green outside, even when it is sweet.', options: [fruitCard('guava'), fruitCard('coconut'), fruitCard('orange')] },
  { say: 'Which fruit is brown?', done: 'A coconut has a hard brown shell.', options: [fruitCard('coconut'), art('tomato.svg', 'Tomato'), fruitCard('pawpaw')] },
  { say: 'Which one is red?', done: 'A ripe tomato is red.', options: [art('tomato.svg', 'Tomato'), art('banana.svg', 'Bananas'), fruitCard('guava')] },
];
const colour = (n: number): FarmStep => { const { say, ...rest } = COLOURS[n % COLOURS.length]; return { kind: 'one', say: [say], ...rest }; };
const TREES: FruitId[] = ['mango', 'orange', 'guava', 'cashew'];
const onTrees = (n: number) => TREES[n % TREES.length];
const shake = (v: number, n: number): FarmStep => ({ kind: 'shake', fruit: onTrees(v), n, options: near(n) });
const add = (v: number, a: number, b: number): FarmStep => ({ kind: 'add', fruit: onTrees(v), a, b, options: near(a + b) });
const hide = (v: number, total: number, hidden: number): FarmStep => ({ kind: 'hide', fruit: onTrees(v), total, hidden, options: near(hidden) });
const slice = (n: number, guess: number): FarmStep => {
  const fruit = CUT[n % CUT.length];
  return { kind: 'slice', fruit, guess: guess ? shuffle(from(CUT, n, 8).filter((_, i) => i % 3 === 0).slice(0, guess)) : null };
};
const inside = (n: number, count: number): FarmStep => link(from(CUT, 0, CUT.length).map((id) => ({
  a: fruitCard(id), b: { picture: pic(FRUITS[id].inside!), label: '' },
})), n, count, MATCH_INSIDE, INSIDE_DONE);
const riddle = (n: number, others: number): FarmStep => {
  const { fruit, not } = RIDDLES[n % RIDDLES.length];
  return { kind: 'one', say: [...FRUITS[fruit].clues, WHAT_AM_I], done: FRUITS[fruit].look, options: [fruit, ...not.slice(0, others)].map(fruitCard) };
};
const place = (n: number, spots: Spot[], each: number): FarmStep => ({ kind: 'place', spots, items: shuffle(spots.flatMap((spot) => from(PLACES.filter((p) => p.spot === spot), n, each))) });
const plants = (n: number, count: number) => link(PLANTS, n, count, JOIN_PLANTS, PLANTS_DONE);
const ROOTS: RootId[] = ['carrot', 'yam', 'cassava'];
function pull(root: RootId, count: number, ask: 'longest' | 'shortest' | 'order'): FarmStep {
  const sizes = count <= 3 ? [2, 5, 8] : count === 4 ? [2, 4, 6, 8] : [2, 3.5, 5, 6.5, 8];
  return { kind: 'pull', root, sizes: mixedUp(sizes.length).map((i) => sizes[i]), ask };
}
const measure = (n: number, both: boolean): FarmStep => {
  const a = 5 + (n % 4), b = 2 + (n % 3);
  return { kind: 'measure', root: ROOTS[n % 3], sizes: both ? [a, b] : [a], options: near(both ? a - b : a) };
};
const maze = (maps: string[], n: number, plan = false): FarmStep => ({ kind: 'maze', map: maps[n % maps.length].split(' '), plan });
const feed = (n: number, counts: number[], extra: boolean): FarmStep => {
  const hungry = counts.map((count, i) => ({ ...MEALS[(n + i) % MEALS.length], n: count }));
  const shelf = shuffle([...hungry.map((h) => h.feed), ...(extra ? ['shoe' as const] : [])]);
  return { kind: 'feed', hungry, shelf };
};
const babies = (n: number, count: number) => link(BABIES, n, count, JOIN_BABIES, BABIES_DONE);
const who = (n: number, others: number, clues: number): FarmStep => {
  const w = WHO[n % WHO.length];
  return { kind: 'one', say: [...w.clues.slice(0, clues), WHO_AM_I], done: w.done, options: w.options.slice(0, others + 1) };
};
const legs = (...animals: AnimalId[]): FarmStep => {
  const n = animals.reduce((sum, a) => sum + ANIMALS[a].legs, 0);
  return { kind: 'legs', animals, options: near(n, 2) };
};

const yellow: Rule = { colour: 0 }, green: Rule = { colour: 1 };
export function buildFarm(game: FarmId, level: Level, visit: number): FarmStep[] {
  const v = visit;
  const at = <T,>(a: T, b: T, c: T) => [a, b, c][level];
  switch (game) {
    case 'plant': return at(
      () => [plot(3), need(v), plot(4), shake(v, 3), need(v + 1)],
      () => [plot(6), kinds(NEEDS, v, 3), inOrder(seedlings), chart(v, 'day')],
      () => [plot(9), inOrder(seedlings), chart(v, 'day'), kinds(NEEDS, v, 4), chart(v + 1, 'grew')],
    )();
    case 'ripe': return at(
      () => [ripe(v, 3, [yellow], false), colour(v), ripe(v + 1, 3, [yellow], false), colour(v + 1), ripe(v + 2, 4, [yellow], false)],
      () => [ripe(v, 3, [yellow, green], false), colour(v), inOrder(ripening), ripe(v + 1, 4, [green, yellow], false)],
      () => [ripe(v, 2, [{ colour: 0, big: true }, { colour: 1, big: false }], true), inOrder(ripening), ripe(v + 1, 2, [{ colour: 1, big: true }, { colour: 0, big: false }], true), ripe(v + 2, 2, [{ colour: 0, big: false }, { colour: 1, big: true }, { colour: 0, big: true }], true)],
    )();
    case 'tree': return at(
      () => [shake(v, 2 + (v % 2)), shake(v + 1, 4), shake(v + 2, 3 + (v % 3)), shake(v + 3, 5)],
      () => [shake(v, 6 + (v % 3)), add(v + 1, 3 + (v % 2), 2), hide(v + 2, 5, 2 + (v % 2)), add(v + 3, 5, 3 + (v % 2)), hide(v, 6, 1 + (v % 3))],
      () => [add(v, 6 + (v % 3), 5), hide(v + 1, 10, 3 + (v % 5)), add(v + 2, 8, 4 + (v % 4)), hide(v + 3, 10, 2 + ((v + 2) % 6)), hide(v, 12, 4 + (v % 4))],
    )();
    case 'inside': return at(
      () => [slice(v * 3, 0), slice(v * 3 + 1, 0), inside(v * 2, 2), slice(v * 3 + 2, 0), inside(v * 2 + 2, 2)],
      () => [slice(v * 2, 3), inside(v, 3), slice(v * 2 + 1, 3), riddle(v, 2), inside(v + 3, 3)],
      () => [riddle(v, 3), slice(v * 2, 3), inside(v, 4), riddle(v + 3, 3), slice(v * 2 + 1, 3)],
    )();
    case 'grow': return at(
      () => [place(v, ['tree', 'ground'], 2), plants(v, 2), place(v + 1, ['tree', 'under'], 2), plants(v + 2, 2)],
      () => [place(v, ['tree', 'under'], 3), plants(v, 3), place(v + 1, ['tree', 'ground', 'under'], 2), riddle(v + 2, 2), plants(v + 2, 3)],
      () => [place(v, ['tree', 'ground', 'under'], 2), plants(v, 4), riddle(v + 1, 3), place(v + 1, ['tree', 'ground', 'under'], 3)],
    )();
    case 'pull': return at(
      () => [pull('carrot', 3, 'longest'), pull('yam', 3, 'shortest'), pull('cassava', 4, 'longest'), pull('carrot', 4, 'shortest')],
      () => [pull(ROOTS[v % 3], 4, 'order'), kinds(PARTS, v, 3), pull(ROOTS[(v + 1) % 3], 5, 'order'), measure(v, false)],
      () => [measure(v, false), pull(ROOTS[v % 3], 5, 'order'), measure(v + 1, true), kinds(PARTS, v, 3), measure(v + 2, true)],
    )();
    case 'goat': return at(
      () => [PATHS[(v * 2) % 6], PATHS[(v * 2 + 1) % 6], maze(MAPS.easy, v), PATHS[(v * 2 + 2) % 6]],
      () => [maze(MAPS.easy, v), maze(MAPS.mazes, v), maze(MAPS.plans, v, true), maze(MAPS.mazes, v + 1), maze(MAPS.plans, v + 1, true)],
      () => [maze(MAPS.plans, v, true), maze(MAPS.hard, v), maze(MAPS.plans, v + 2, true), maze(MAPS.hard, v + 1), maze(MAPS.mazes, v, true)],
    )();
    case 'animals': return at(
      () => [feed(v, [2], true), babies(v, 2), feed(v + 1, [1, 2], false), kinds(LEGS, v, 2), who(v, 2, 1)],
      () => [feed(v, [3, 2], true), babies(v, 3), who(v, 3, 2), feed(v + 2, [4, 3], true), legs('goat', 'rooster')],
      () => [feed(v, [3, 4, 2], true), legs(...from<AnimalId>(['goat', 'cow', 'sheep'], v, 2), 'duck'), babies(v, 4), who(v + 2, 3, 2), legs('rooster', 'duck', 'dog', ...(v % 2 ? ['rabbit' as const] : []))],
    )();
  }
}

/* ---- what Aunty Ada says ---- */
export const WELCOME = 'Welcome to the farm! Play a game, and watch your plants grow.';
export const GROWING = 'Look, your farm is growing! What shall we do today?';
export const WHAT_AM_I = 'What am I?';
export const WHO_AM_I = 'Who am I?';
export const PLANT_THIRSTY = 'The plant is thirsty. What does it need?';
export const PLANT_THIRSTY_DONE = 'Plants drink water with their roots.';
export const PLANT_LIGHT = 'The plant is in the dark. What does it need?';
export const PLANT_LIGHT_DONE = 'Plants use sunlight to make their food.';
export const DIG = 'Dig the holes. Tap the soil!';
export const SOW = 'Now put one seed in each hole.';
export const WATER = 'Now give each seed some water.';
export const plotDone = (n: number) => `${capital(word(n))} seeds, and ${word(n)} little plants!`;
export const dayAsk = (day: number) => `Look at day ${word(day)}. How many blocks tall is the plant?`;
export const dayDone = (day: number, n: number) => `On day ${word(day)}, the plant is ${word(n)} blocks tall.`;
export const grewAsk = (day: number) => `How many blocks did the plant grow from day ${word(day - 1)} to day ${word(day)}?`;
export const grewDone = (n: number) => `It grew ${word(n)} ${n === 1 ? 'block' : 'blocks'}!`;
export const ruleSay = (fruit: RipenId, rule: Rule, first: boolean) => {
  const { many, colours } = RIPENS[fruit];
  return `${first ? 'Pick only' : 'Now pick only'} the ${rule.big === undefined ? '' : rule.big ? 'big ' : 'small '}${colours[rule.colour]} ${many}.`;
};
export const ripeDone = (fruit: RipenId, rule: Rule) => {
  const { many, colours } = RIPENS[fruit];
  return rule.colour === 0 ? `Ripe ${many} are ${colours[0]}, soft and sweet.` : `Green ${many} are not ripe yet. They need more time.`;
};
export const SHAKE = 'Shake the tree! Tap it.';
export const HOW_MANY_FELL = 'How many fell down? Count them.';
export const fell = (n: number) => `${capital(word(n))} fell down!`;
export const ADD_TREES = 'Shake both trees. How many are there altogether?';
export const added = (a: number, b: number) => `${capital(word(a))} and ${word(b)} make ${word(a + b)}.`;
export const hideSay = (total: number) => `There are ${word(total)} fruits. Some are hiding in the basket. How many?`;
export const hidden = (total: number, n: number) => `${capital(word(total - n))} outside and ${word(n)} inside make ${word(total)}.`;
export const cutSay = (id: FruitId) => `Cut the ${FRUITS[id].name} open. Swipe across it!`;
export const guessSay = (id: FruitId) => `What is inside the ${FRUITS[id].name}? Make a guess!`;
export const GUESSED = 'Let us cut it open and see!';
export const YOU_KNEW = 'You guessed it!';
export const A_SURPRISE = 'What a surprise!';
export const MATCH_INSIDE = 'Join each fruit to its inside.';
export const INSIDE_DONE = 'You know what is inside every fruit!';
export const PLACE = 'Where does it grow? Put each one in its place.';
export const PLACE_DONE = 'Everything is growing in the right place!';
export const JOIN_PLANTS = 'Which plant does it come from? Join them.';
export const PLANTS_DONE = 'You found every plant!';
export const PULL = 'Pull them all up!';
export const LONGEST = 'Which one is the longest?';
export const LONGEST_DONE = 'Yes, that one is the longest.';
export const SHORTEST = 'Which one is the shortest?';
export const SHORTEST_DONE = 'Yes, that one is the shortest.';
export const LINE_UP = 'Tap them in order. Start with the shortest.';
export const LINE_UP_DONE = 'Shortest to longest. Perfect!';
export const MEASURE = 'Count the blocks. How long is it?';
export const measured = (n: number) => `It is ${word(n)} blocks long.`;
export const LONGER = 'How many blocks longer is the top one?';
export const longerDone = (a: number, b: number) => `${capital(word(a))} is ${word(a - b)} more than ${word(b)}.`;
export const MAZE = 'Move your finger to take the goat home. Go around the bushes!';
export const PLAN = 'Tap the arrows to plan the way home. Then tap go!';
export const BUMP = 'Oh, a bush! Change your plan and try again.';
export const NOT_HOME = 'Not home yet. Add more arrows!';
export const GOAT_HOME = 'The goat is home and happy!';
export const FEED = 'The animals are hungry!';
export const feedSay = ({ animal, feed: id, n }: Hungry) => `Give the ${ANIMALS[animal].name} ${word(n)} ${FEEDS[id].few[n === 1 ? 0 : 1]}.`;
export const FULL = 'I am full. Thank you!';
export const NOT_MY_FOOD = 'I do not eat that!';
export const FEED_DONE = 'Everyone has eaten. Good farmer!';
export const JOIN_BABIES = 'Help each mother find her baby.';
export const BABIES_DONE = 'Every baby is with its mother!';
export const LEGS_ASK = 'How many legs are there altogether?';
export const legsDone = (n: number) => `There are ${word(n)} legs altogether.`;
export const PUT_HERE = 'Drag it to its place, or tap the place.';

export const TAKE_HOME_FARM: Record<FarmId, [string, string, string]> = {
  plant: ['Water a plant at home with a grown-up.', 'Put a bean on wet cotton, and look at it every day.', 'Plant a bean, and measure it every day.'],
  ripe: ['Find something yellow at home.', 'Ask a grown-up how they choose a ripe mango.', 'Find a fruit that changes colour, and draw it before and after.'],
  tree: ['Count five leaves outside.', 'Hide some bottle tops under a cup. How many are hiding?', 'Take ten stones and split them in two ways.'],
  inside: ['Ask to see inside a fruit before you eat it.', 'Guess how many seeds are in an orange, then count them.', 'Draw a fruit outside and inside.'],
  grow: ['Look for a tree with fruit near your home.', 'Name three things that grow on trees.', 'Ask a grown-up what crops grow in your state.'],
  pull: ['Find a long spoon and a short spoon.', 'Put three things in order, from short to long.', 'Measure your table with your hands. How many hands long is it?'],
  goat: ['Walk along a line on the floor.', 'Tell someone the way from your bed to the door.', 'Hide a toy, and give someone steps to find it.'],
  animals: ['Move like your favourite farm animal.', 'Name three animals and their babies.', 'How many legs are in your home? Count them all!'],
};

/** Every sentence a step can say. */
export function linesOf(s: FarmStep): string[] {
  const upTo = (n: number) => Array.from({ length: n }, (_, i) => countSay(i + 1));
  switch (s.kind) {
    case 'plot': return [DIG, SOW, WATER, plotDone(s.n), ...upTo(s.n)];
    case 'chart': return s.ask === 'day' ? [dayAsk(s.at + 1), dayDone(s.at + 1, s.heights[s.at])] : [grewAsk(s.at + 1), grewDone(s.heights[s.at] - s.heights[s.at - 1])];
    case 'ripe': return s.rules.flatMap((r, i) => [ruleSay(s.fruit, r, !i), ripeDone(s.fruit, r)]);
    case 'shake': return [SHAKE, HOW_MANY_FELL, fell(s.n), ...upTo(s.n)];
    case 'add': return [ADD_TREES, added(s.a, s.b), ...upTo(s.a + s.b)];
    case 'hide': return [hideSay(s.total), hidden(s.total, s.hidden)];
    case 'slice': return [cutSay(s.fruit), FRUITS[s.fruit].look, ...(s.guess ? [guessSay(s.fruit), GUESSED, YOU_KNEW, A_SURPRISE] : [])];
    case 'place': return [PLACE, PLACE_DONE, PUT_HERE, ...s.items.map((i) => i.say), ...s.items.map((i) => `${i.label}.`)];
    case 'pull': return [PULL, LONGEST, LONGEST_DONE, SHORTEST, SHORTEST_DONE, LINE_UP, LINE_UP_DONE, ...upTo(s.sizes.length)];
    case 'measure': return s.sizes.length > 1 ? [LONGER, longerDone(s.sizes[0], s.sizes[1]!)] : [MEASURE, measured(s.sizes[0])];
    case 'path': return [s.say];
    case 'maze': return s.plan ? [PLAN, BUMP, NOT_HOME, GOAT_HOME] : [MAZE, GOAT_HOME];
    case 'feed': return [FEED, FULL, NOT_MY_FOOD, FEED_DONE, ...s.hungry.map(feedSay), ...upTo(Math.max(...s.hungry.map((h) => h.n)))];
    case 'legs': return [LEGS_ASK, legsDone(s.animals.reduce((sum, a) => sum + ANIMALS[a].legs, 0)), ...upTo(s.animals.length)];
    default: return sharedLines(s);
  }
}

export function allLines(): string[] {
  const lines = new Set<string>([WELCOME, GROWING, ...Object.values(TAKE_HOME_FARM).flat()]);
  for (let visit = 0; visit < 60; visit++) {
    for (const level of [0, 1, 2] as Level[]) {
      for (const { id } of FARM_GAMES) for (const step of buildFarm(id, level, visit)) linesOf(step).forEach((line) => lines.add(line));
    }
  }
  return [...lines];
}
