// Safari Land. Every picture, question and spoken sentence of its eight games is here.
// After a change, run tools/school-voice.py so that Aunty Ada can say the new lines.
import { countSay, word } from '../school/content.ts';
import type { Level } from '../school/content.ts';
import { capital, mixedUp, shuffle } from '../market/goods.ts';
import type { Card } from '../market/goods.ts';
import { linesOf as sharedLines } from '../market/old.ts';
import type { OldStep, Pair } from '../market/old.ts';

export type SafariId = 'sounds' | 'who' | 'tracks' | 'nature' | 'torch' | 'families' | 'pool' | 'clean';
const pic = (file: string) => `safari/${file}`;

export const SAFARI_GAMES: { id: SafariId; title: string; emoji: string; description: string; picture: string }[] = [
  { id: 'sounds', title: 'Animal Sounds', emoji: '👂🏾', description: 'Listen well. Who is making that sound?', picture: pic('frog.webp') },
  { id: 'who', title: 'Animal Match', emoji: '🐾', description: 'Peek, match and guess the animal.', picture: pic('lion.webp') },
  { id: 'tracks', title: 'Follow the Tracks', emoji: '👣', description: 'Whose footprints are in the sand?', picture: pic('elephant.webp') },
  { id: 'nature', title: 'Nature Explorer', emoji: '🌳', description: 'Take each animal to the place it lives.', picture: pic('monkey.webp') },
  { id: 'torch', title: 'Night Torch', emoji: '🔦', description: 'Shine your light and find who is awake.', picture: pic('owl.webp') },
  { id: 'families', title: 'Animal Families', emoji: '🥚', description: 'Fur, feathers, eggs and babies.', picture: pic('butterfly.webp') },
  { id: 'pool', title: 'The Water Hole', emoji: '💧', description: 'Count the animals that come to drink.', picture: pic('hippo.webp') },
  { id: 'clean', title: 'Care for Nature', emoji: '♻️', description: 'Pick up the rubbish and keep animals safe.', picture: pic('turtle.svg') },
];

/* ---- animals ---- */
interface Animal { name: string; many: string; picture: string; fact: string }
const all = <K extends string>(list: Record<K, Animal>) => list;
export const ANIMALS = all({
  elephant: { name: 'elephant', many: 'elephants', picture: 'elephant.webp', fact: 'Elephants drink with their long trunks. In Nigeria you can see them at Yankari.' },
  lion: { name: 'lion', many: 'lions', picture: 'lion.webp', fact: 'Lions live in families called prides. A few lions live in Nigeria.' },
  leopard: { name: 'leopard', many: 'leopards', picture: 'leopard.webp', fact: 'Leopards have spots, and they climb trees very well.' },
  hippo: { name: 'hippo', many: 'hippos', picture: 'hippo.webp', fact: 'Hippos stay in the water all day to keep cool. At night they come out to eat grass.' },
  crocodile: { name: 'crocodile', many: 'crocodiles', picture: 'crocodile.webp', fact: 'Crocodiles have many sharp teeth. They lay eggs by the river.' },
  gorilla: { name: 'gorilla', many: 'gorillas', picture: 'gorilla.webp', fact: 'Special gorillas live in Cross River State. Only a few are left, so we must keep them safe.' },
  monkey: { name: 'monkey', many: 'monkeys', picture: 'monkey.webp', fact: 'Monkeys use their hands to climb, and to pick fruit. Many live in Lekki.' },
  parrot: { name: 'parrot', many: 'parrots', picture: 'parrot.webp', fact: 'The grey parrot has a red tail. It can copy the way people talk.' },
  turtle: { name: 'sea turtle', many: 'sea turtles', picture: 'turtle.svg', fact: 'Sea turtles swim with flippers. They come to our beaches to lay their eggs.' },
  antelope: { name: 'antelope', many: 'antelopes', picture: 'antelope.webp', fact: 'Antelopes run fast and jump high to get away from lions.' },
  tortoise: { name: 'tortoise', many: 'tortoises', picture: 'tortoise.webp', fact: 'A tortoise walks slowly, and it can hide inside its shell.' },
  owl: { name: 'owl', many: 'owls', picture: 'owl.webp', fact: 'Owls sleep in the day. At night they fly very quietly.' },
  bat: { name: 'bat', many: 'bats', picture: 'bat.webp', fact: 'Bats sleep hanging upside down. They fly at night.' },
  frog: { name: 'frog', many: 'frogs', picture: 'frog.webp', fact: 'Frogs start life in water. Then they grow legs and jump on land.' },
  snake: { name: 'snake', many: 'snakes', picture: 'snake.webp', fact: 'A snake has no legs. If you see one, stay far away and tell a grown-up.' },
  butterfly: { name: 'butterfly', many: 'butterflies', picture: 'butterfly.webp', fact: 'A butterfly was once a caterpillar.' },
  bee: { name: 'bee', many: 'bees', picture: 'bee.webp', fact: 'Bees visit flowers and make honey.' },
  snail: { name: 'snail', many: 'snails', picture: 'snail.webp', fact: 'A snail carries its home on its back. It comes out when it is wet.' },
  fish: { name: 'fish', many: 'fish', picture: 'fish.webp', fact: 'Fish use gills to breathe under the water.' },
  dolphin: { name: 'dolphin', many: 'dolphins', picture: 'dolphin.webp', fact: 'A dolphin lives in the sea, but it comes up to breathe air.' },
  shark: { name: 'shark', many: 'sharks', picture: 'shark.webp', fact: 'A shark is a big fish with many teeth.' },
  bird: { name: 'bird', many: 'birds', picture: 'weaver.webp', fact: 'This little yellow bird weaves its own nest from grass.' },
  cricket: { name: 'cricket', many: 'crickets', picture: 'cricket.webp', fact: 'Crickets rub their wings together to sing at night.' },
});
export type AnimalId = keyof typeof ANIMALS;
export const picture = (id: AnimalId) => pic(ANIMALS[id].picture);
const card = (id: AnimalId): Card => ({ picture: picture(id), label: capital(ANIMALS[id].name) });

/** The child's own animal book: one real photo for every game they finish. */
export const BOOK: AnimalId[] = ['elephant', 'monkey', 'turtle', 'lion', 'parrot', 'hippo', 'antelope', 'crocodile', 'owl', 'tortoise', 'leopard', 'gorilla'];
export const photo = (id: AnimalId) => pic(`photo-${id}.webp`);
const real = (id: AnimalId): Card => ({ picture: photo(id), label: capital(ANIMALS[id].name) });

/* ---- sounds ---- */
interface Sound { label: string; picture: string; done: string }
const heard = <K extends string>(list: Record<K, Sound>) => list;
export const SOUNDS = heard({
  frog: { label: 'Frog', picture: pic('frog.webp'), done: 'That was a frog. Frogs croak near water.' },
  bird: { label: 'Little bird', picture: pic('weaver.webp'), done: 'That was a little bird. Birds sing to call their friends.' },
  bee: { label: 'Bee', picture: pic('bee.webp'), done: 'That was a bee. Its fast wings go buzz.' },
  cricket: { label: 'Cricket', picture: pic('cricket.webp'), done: 'That was a cricket. It sings with its wings.' },
  crow: { label: 'Crow', picture: pic('crow.webp'), done: 'That was a crow. Crows shout caw, caw!' },
  rooster: { label: 'Rooster', picture: '🐓', done: 'That was a rooster. He wakes everybody up.' },
  hen: { label: 'Hen', picture: '🐔', done: 'That was a hen. She says cluck, cluck.' },
  dog: { label: 'Dog', picture: '🐕', done: 'That was a dog. Dogs bark to tell us something.' },
  cow: { label: 'Cow', picture: '🐄', done: 'That was a cow. Cows say moo.' },
  sheep: { label: 'Sheep', picture: '🐑', done: 'That was a sheep. Sheep say baa.' },
  cat: { label: 'Cat', picture: '🐈', done: 'That was a cat. Cats say meow.' },
  rain: { label: 'Rain', picture: pic('rain.webp'), done: 'That was the rain. Plants and animals need it.' },
  thunder: { label: 'Thunder', picture: pic('thunder.webp'), done: 'That was thunder. When you hear it, go inside.' },
  waves: { label: 'Waves', picture: pic('waves.webp'), done: 'Those were waves. The sea rolls onto the beach.' },
  wind: { label: 'Wind', picture: pic('wind.webp'), done: 'That was the wind. It moves the trees.' },
});
export type SoundId = keyof typeof SOUNDS;
/** Sounds that are easy to tell apart stand next to each other here. */
const EASY: SoundId[] = ['frog', 'rooster', 'cat', 'thunder', 'dog', 'bird', 'cow', 'bee', 'sheep', 'crow', 'waves', 'hen', 'cricket'];
const WEATHER: SoundId[] = ['thunder', 'rain', 'wind', 'waves'];

/* ---- places ---- */
export type Place = 'savanna' | 'forest' | 'river' | 'sea';
export const PLACES: Record<Place, { label: string; animals: AnimalId[]; clues: string[]; done: string }> = {
  savanna: { label: 'Grassland', animals: ['lion', 'elephant', 'antelope', 'tortoise'], clues: ['I am wide and open.', 'I have tall grass and only a few trees.'], done: 'Grassland! Lions and antelopes live here.' },
  forest: { label: 'Rainforest', animals: ['monkey', 'gorilla', 'parrot', 'snail'], clues: ['I have very many tall trees.', 'It rains on me again and again.'], done: 'Rainforest! Monkeys and parrots live high in the trees.' },
  river: { label: 'River', animals: ['hippo', 'crocodile', 'frog'], clues: ['My water is not salty.', 'I flow and flow, until I reach the sea.'], done: 'A river! The biggest rivers in Nigeria are the Niger and the Benue.' },
  sea: { label: 'Sea', animals: ['turtle', 'dolphin', 'shark'], clues: ['My water is salty.', 'I have waves and a sandy beach.'], done: 'The sea! You can visit it in Lagos.' },
};
export const placePhoto = (id: Place) => pic(`place-${id}.webp`);
const ALL_PLACES = Object.keys(PLACES) as Place[];

/* ---- footprints ---- */
type PrintId = 'elephant' | 'lion' | 'bird' | 'antelope' | 'monkey' | 'duck' | 'child';
const PRINTS: Record<PrintId, { who: Card; clue: string; done: string }> = {
  elephant: { who: card('elephant'), clue: 'This footprint is very big and round.', done: 'An elephant! Its foot is bigger than your plate.' },
  lion: { who: card('lion'), clue: 'This footprint has four soft toes.', done: 'A lion! It walks quietly on soft paws.' },
  bird: { who: { picture: pic('weaver.webp'), label: 'Bird' }, clue: 'This footprint is small, with thin toes.', done: 'A bird! Its thin toes hold on to branches.' },
  antelope: { who: card('antelope'), clue: 'This footprint is split into two halves.', done: 'An antelope! Its hard feet are called hooves.' },
  monkey: { who: card('monkey'), clue: 'This one looks like a hand.', done: 'A monkey! It has fingers, just like you.' },
  duck: { who: { picture: '🦆', label: 'Duck' }, clue: 'The toes are joined together, for swimming.', done: 'A duck! Its flat feet push the water.' },
  child: { who: { picture: '🧒🏾', label: 'Child' }, clue: 'This footprint has five little toes.', done: 'A child, just like you! Count your own toes.' },
};
const print = (id: PrintId) => pic(`print-${id}.svg`);
const PRINT_IDS = Object.keys(PRINTS) as PrintId[];

/* ---- rubbish ---- */
export type TrashId = 'sachet' | 'bottle' | 'can' | 'nylon';
export const TRASH: Record<TrashId, [string, string]> = {
  sachet: ['water sachet', 'water sachets'], bottle: ['bottle', 'bottles'], can: ['can', 'cans'], nylon: ['nylon bag', 'nylon bags'],
};
export const trashPicture = (id: TrashId) => pic(`${id}.svg`);

/* ---- steps ---- */
type Kinds = Omit<Extract<OldStep, { kind: 'kinds' }>, 'kind'>;
export type SafariStep =
  | Extract<OldStep, { kind: 'one' | 'link' | 'kinds' | 'order' | 'pairs' }>
  | { kind: 'path'; emoji: string; goal: string; stroke: string; say: string }
  /** One sound, or two or three to find in the order they were heard. */
  | { kind: 'hear'; play: SoundId[]; options: SoundId[] }
  | { kind: 'peek'; animal: AnimalId; options: AnimalId[]; grid: number }
  /** Pictures in the sand. With `blank`, the child says what comes next. */
  | { kind: 'trail'; row: string[]; blank: boolean; options: Card[]; say: string; done: string }
  | { kind: 'home'; places: Place[]; items: { animal: AnimalId; place: Place }[] }
  /** Find these one after another, in the dark. */
  | { kind: 'torch'; find: AnimalId[]; others: AnimalId[] }
  /** Find so many of the same animal. */
  | { kind: 'gather'; animal: AnimalId; n: number; others: AnimalId[] }
  /** Animals come to the water (a change above 0) or go home. Without options it is only for counting. */
  | { kind: 'pool'; animal: AnimalId; start: number; change: number; options: number[] | null }
  | { kind: 'more'; sides: [{ animal: AnimalId; n: number }, { animal: AnimalId; n: number }]; ask: 'more' | 'fewer' | 'by'; options: number[] }
  | { kind: 'litter'; place: Place; trash: TrashId[]; keep: string[]; count: TrashId | null; options: number[] }
  | { kind: 'scrub'; n: number };

const from = <T,>(list: T[], start: number, count: number) => Array.from({ length: count }, (_, i) => list[(start + i) % list.length]);
const near = (n: number) => shuffle([n, n + 1, n - 1 > 0 ? n - 1 : n + 2]);
const kinds = (set: Kinds, n: number, each: number): SafariStep => ({ ...set, kind: 'kinds', items: shuffle(([0, 1] as const).flatMap((bin) => from(set.items.filter((i) => i.bin === bin), n, each))) });
const link = (pairs: Pair[], n: number, count: number, say: string, done: string): SafariStep => ({ kind: 'link', say, done, pairs: from(pairs, n, count), right: mixedUp(count), shadows: false });

/* sounds */
const hear = (n: number, count: number): SafariStep => {
  const [right, ...others] = from(EASY, n, count);
  return { kind: 'hear', play: [right], options: shuffle([right, ...others]) };
};
const inOrder = (n: number, count: number, more: number): SafariStep => {
  const some = from(EASY, n, count + more);
  return { kind: 'hear', play: some.slice(0, count), options: shuffle(some) };
};
const weather = (n: number, count: number): SafariStep => {
  const some = from(WEATHER, n, count);
  return { kind: 'hear', play: [some[0]], options: shuffle(some) };
};

/* riddles and matching */
const RIDDLES: { animal: AnimalId; clues: string[]; not: AnimalId[] }[] = [
  { animal: 'elephant', clues: ['I am very big and grey.', 'I drink with my long nose.'], not: ['bird', 'tortoise', 'lion'] },
  { animal: 'tortoise', clues: ['I walk very slowly.', 'I hide inside my hard shell.'], not: ['antelope', 'parrot', 'monkey'] },
  { animal: 'parrot', clues: ['I have grey feathers and a red tail.', 'I can copy your words.'], not: ['hippo', 'snake', 'monkey'] },
  { animal: 'crocodile', clues: ['I live in the river.', 'My mouth is long and full of teeth.'], not: ['parrot', 'antelope', 'frog'] },
  { animal: 'monkey', clues: ['I climb trees with my hands and feet.', 'I love to eat fruit.'], not: ['fish', 'lion', 'tortoise'] },
  { animal: 'snake', clues: ['I have no legs at all.', 'I move on my tummy.'], not: ['antelope', 'bird', 'lion'] },
  { animal: 'lion', clues: ['I have thick hair around my face.', 'I roar very loudly.'], not: ['butterfly', 'frog', 'antelope'] },
  { animal: 'butterfly', clues: ['I have big, bright wings.', 'I was once a caterpillar.'], not: ['elephant', 'fish', 'owl'] },
  { animal: 'hippo', clues: ['I am big and round, with a wide mouth.', 'I stay in the water all day.'], not: ['bee', 'monkey', 'lion'] },
  { animal: 'bee', clues: ['I am small, and I say buzz.', 'I make sweet honey.'], not: ['crocodile', 'owl', 'butterfly'] },
];
const NIGHT_RIDDLES: typeof RIDDLES = [
  { animal: 'owl', clues: ['I am a bird with big round eyes.', 'I wake up when you go to bed.'], not: ['bee', 'monkey', 'parrot'] },
  { animal: 'bat', clues: ['I sleep upside down.', 'I have wings, but I am not a bird.'], not: ['owl', 'antelope', 'bee'] },
  { animal: 'cricket', clues: ['I am small, and I can jump.', 'You hear me sing at night.'], not: ['elephant', 'fish', 'butterfly'] },
];
const riddle = (list: typeof RIDDLES, n: number, clues: number, others: number): SafariStep => {
  const { animal, clues: said, not } = list[n % list.length];
  return { kind: 'one', say: [...said.slice(0, clues), WHO_AM_I], done: ANIMALS[animal].fact, options: [animal, ...not.slice(0, others)].map(card) };
};
const spot = (n: number): SafariStep => {
  const [right, ...others] = [BOOK[n % 12], BOOK[(n + 3) % 12], BOOK[(n + 7) % 12]];
  return { kind: 'one', say: [findSay(right)], done: ANIMALS[right].fact, options: [right, ...others].map(real) };
};
const REAL: Pair[] = BOOK.map((id) => ({ a: { picture: photo(id), label: '' }, b: card(id) }));
const SKINS: Pair[] = (['leopard', 'elephant', 'turtle', 'crocodile', 'tortoise'] as const).map((id) => ({ a: card(id), b: { picture: pic(`skin-${id}.webp`), label: '' } }));
const peek = (n: number, grid: number): SafariStep => {
  const right = BOOK[(n * 5) % 12];
  return { kind: 'peek', animal: right, grid, options: shuffle([right, BOOK[(n * 5 + 1) % 12], BOOK[(n * 5 + 7) % 12]]) };
};
const PAIRS: AnimalId[] = ['lion', 'parrot', 'crocodile', 'butterfly', 'monkey', 'fish', 'owl', 'elephant', 'bee', 'turtle', 'frog', 'leopard'];
const pairs = (n: number, count: number): SafariStep => ({ kind: 'pairs', cards: from(PAIRS, n * 3, count).map(card) });
const ODD: { say: string; done: string; odd: AnimalId; same: AnimalId[] }[] = [
  { say: 'Which one cannot fly?', done: 'A tortoise has no wings. It walks.', odd: 'tortoise', same: ['parrot', 'bee', 'bat'] },
  { say: 'Which one has no legs?', done: 'A snake has no legs. It slides on its tummy.', odd: 'snake', same: ['lion', 'monkey', 'crocodile'] },
  { say: 'Which one has feathers?', done: 'The parrot is a bird. All birds have feathers.', odd: 'parrot', same: ['bat', 'leopard', 'frog'] },
  { say: 'Which one lives in the sea?', done: 'The dolphin lives in the sea.', odd: 'dolphin', same: ['gorilla', 'antelope', 'owl'] },
  { say: 'Which one has a shell?', done: 'A tortoise has a hard shell to keep it safe.', odd: 'tortoise', same: ['elephant', 'frog', 'snake'] },
  { say: 'Which one eats only plants?', done: 'An antelope eats grass and leaves.', odd: 'antelope', same: ['lion', 'crocodile', 'owl'] },
];
const odd = (n: number, others: number): SafariStep => {
  const { say, done, odd: right, same } = ODD[n % ODD.length];
  return { kind: 'one', say: [say], done, options: [right, ...same.slice(0, others)].map(card) };
};

/* tracks */
const PATHS: Extract<SafariStep, { kind: 'path' }>[] = [
  { kind: 'path', emoji: '🐘', goal: '🌳', stroke: 'M12 60C36 20 62 24 88 58', say: 'Follow the elephant tracks to the tall tree.' },
  { kind: 'path', emoji: '🐒', goal: '🍌', stroke: 'M12 34C30 82 46 82 52 50S76 18 88 60', say: 'Take the monkey to the banana.' },
  { kind: 'path', emoji: '🐢', goal: '🌊', stroke: 'M14 22C60 14 92 34 62 52S24 78 86 80', say: 'Help the baby turtle find the sea.' },
  { kind: 'path', emoji: '🦛', goal: '💧', stroke: 'M12 76L34 26L56 74L86 28', say: 'Take the hippo back to the cool water.' },
];
const path = (n: number) => PATHS[n % PATHS.length];
const NIGHT_PATH: SafariStep = { kind: 'path', emoji: '🦇', goal: '🌙', stroke: 'M12 78C26 30 40 30 46 58S70 84 86 24', say: 'Fly the bat up to the moon.' };
const maker = (n: number, others: number): SafariStep => {
  const id = PRINT_IDS[n % 7];
  return { kind: 'trail', row: [print(id)], blank: false, options: [id, ...from(PRINT_IDS, n + 2, others)].map((i) => PRINTS[i].who), say: `${PRINTS[id].clue} ${WHO_WALKED}`, done: PRINTS[id].done };
};
const same = (n: number): SafariStep => {
  const [right, ...others] = from(PRINT_IDS, n, 3);
  return { kind: 'trail', row: [print(right)], blank: false, options: [right, ...others].map((id) => ({ picture: print(id), label: '' })), say: SAME_PRINT, done: PRINTS[right].done };
};
/** A pattern such as "ab" or "abb", shown until the child must say what comes next. */
const pattern = (n: number, rule: string, shown: number): SafariStep => {
  const made = from(PRINT_IDS, n * 2, 3);
  const at = (i: number) => made['abc'.indexOf(rule[i % rule.length])];
  const right = at(shown);
  const others = made.filter((id) => id !== right).slice(0, rule.includes('c') ? 2 : 1);
  return { kind: 'trail', row: Array.from({ length: shown }, (_, i) => print(at(i))), blank: true, options: [right, ...others].map((id) => ({ picture: print(id), label: '' })), say: NEXT_PRINT, done: PATTERN_DONE };
};
const TRACKS: Pair[] = PRINT_IDS.map((id) => ({ a: PRINTS[id].who, b: { picture: print(id), label: '' } }));

/* places */
const home = (n: number, places: Place[], each: number): SafariStep => ({ kind: 'home', places, items: shuffle(places.flatMap((place) => from(PLACES[place].animals, n, each).map((animal) => ({ animal, place })))) });
const where = (n: number, others: number, clues: number): SafariStep => {
  const places = from(ALL_PLACES, n, 1 + others);
  return { kind: 'one', say: [...PLACES[places[0]].clues.slice(0, clues), WHERE_AM_I], done: PLACES[places[0]].done, options: places.map((id) => ({ picture: placePhoto(id), label: PLACES[id].label })) };
};
const LIVES: Pair[] = ALL_PLACES.map((id, i) => ({ a: card((['lion', 'monkey', 'crocodile', 'turtle'] as const)[i]), b: { picture: placePhoto(id), label: PLACES[id].label } }));
const NEEDS: { say: string; done: string; options: Card[] }[] = [
  { say: 'A bird wants to build a nest. What does it need?', done: 'Birds build nests with grass and sticks.', options: [{ picture: '🌾', label: 'Grass' }, { picture: '🧦', label: 'Sock' }, { picture: '🥄', label: 'Spoon' }] },
  { say: 'The antelope is hungry. What does it eat?', done: 'Antelopes eat grass and leaves.', options: [{ picture: '🌿', label: 'Leaves' }, { picture: '🍖', label: 'Meat' }, { picture: '🍞', label: 'Bread' }] },
  { say: 'It is a hot day. How does the hippo keep cool?', done: 'The hippo sits in the water, and only its eyes and nose stay out.', options: [{ picture: '💧', label: 'Water' }, { picture: '🧦', label: 'Socks' }, { picture: '🧥', label: 'Coat' }] },
  { say: 'A lion is near! How does the tortoise stay safe?', done: 'It pulls its head and legs into its shell.', options: [{ picture: '🐢', label: 'Hides in its shell' }, { picture: '🎈', label: 'Flies away' }, { picture: '🚪', label: 'Shuts the door' }] },
];
const need = (n: number): SafariStep => ({ kind: 'one', say: [NEEDS[n % 4].say], done: NEEDS[n % 4].done, options: NEEDS[n % 4].options });

/* the night */
const NIGHT: AnimalId[] = ['owl', 'frog', 'leopard', 'bat', 'cricket', 'hippo', 'snail', 'lion'];
const torch = (n: number, find: number, others: number): SafariStep => {
  const some = from(NIGHT, n * 3, find + others);
  return { kind: 'torch', find: some.slice(0, find), others: some.slice(find) };
};
const gather = (n: number, count: number, others: number): SafariStep => ({ kind: 'gather', animal: NIGHT[(n * 3 + 1) % 8], n: count, others: from(NIGHT, n * 3 + 2, others) });
const nightSound = (n: number): SafariStep => ({ kind: 'hear', play: [n % 2 ? 'cricket' : 'frog'], options: shuffle([n % 2 ? 'cricket' : 'frog', 'rooster', 'dog']) });
const item = (bin: 0 | 1) => (id: AnimalId) => ({ ...card(id), bin });
const DAY_NIGHT: Kinds = {
  say: 'Is it awake in the day, or at night?',
  bins: [{ label: 'Day', picture: '☀️' }, { label: 'Night', picture: '🌙' }],
  items: [...(['bee', 'monkey', 'butterfly', 'parrot'] as const).map(item(0)), ...(['owl', 'bat', 'cricket', 'leopard'] as const).map(item(1))],
};

/* families */
const FLY_SWIM: Kinds = {
  say: 'Does it fly, or does it swim?',
  bins: [{ label: 'Fly', picture: '☁️' }, { label: 'Swim', picture: pic('waves.webp') }],
  items: [...(['parrot', 'butterfly', 'bee', 'owl'] as const).map(item(0)), ...(['fish', 'turtle', 'dolphin', 'shark'] as const).map(item(1))],
};
const FUR_FEATHERS: Kinds = {
  say: 'Does it have fur, or feathers?',
  bins: [{ label: 'Fur', picture: pic('skin-leopard.webp') }, { label: 'Feathers', picture: pic('feather.webp') }],
  items: [...(['lion', 'monkey', 'leopard', 'gorilla'] as const).map(item(0)), ...(['parrot', 'owl', 'bird'] as const).map(item(1))],
};
const EGG_BABY: Kinds = {
  say: 'Does the mother lay eggs, or not?',
  bins: [{ label: 'Eggs', picture: '🥚' }, { label: 'No eggs', picture: '🍼' }],
  items: [...(['crocodile', 'tortoise', 'parrot', 'frog', 'owl'] as const).map(item(0)), ...(['elephant', 'lion', 'monkey', 'hippo', 'gorilla'] as const).map(item(1))],
};
const PLANT_MEAT: Kinds = {
  say: 'Does it eat plants, or meat?',
  bins: [{ label: 'Plants', picture: '🌿' }, { label: 'Meat', picture: pic('meat.webp') }],
  items: [...(['elephant', 'antelope', 'gorilla', 'hippo'] as const).map(item(0)), ...(['lion', 'crocodile', 'leopard', 'shark'] as const).map(item(1))],
};
type Life = { say: string; done: string; cards: Card[] };
const life = (say: string, done: string, ...cards: [string, string][]): Life => ({ say, done, cards: cards.map(([file, label]) => ({ picture: pic(file), label })) });
const SHORT_LIVES: Life[] = [
  life('How does a sea turtle grow? Put the pictures in order.', 'The mother leaves her eggs in the sand. The babies run to the sea!', ['turtle-eggs.svg', 'Eggs'], ['turtle-baby.svg', 'Baby'], ['turtle.svg', 'Turtle']),
  life('How does a frog grow? Put the pictures in order.', 'A baby frog is called a tadpole. It swims like a fish!', ['frog-eggs.svg', 'Eggs'], ['tadpole.svg', 'Tadpole'], ['frog.webp', 'Frog']),
  life('How does a butterfly grow? Put the pictures in order.', 'First it crawls. Then it flies!', ['caterpillar.webp', 'Caterpillar'], ['chrysalis.svg', 'Asleep'], ['butterfly.webp', 'Butterfly']),
];
const LONG_LIVES: Life[] = [
  life('How does a frog grow? Put the pictures in order.', 'The tadpole grows legs, and its tail goes away. Now it is a frog!', ['frog-eggs.svg', 'Eggs'], ['tadpole.svg', 'Tadpole'], ['tadpole-legs.svg', 'With legs'], ['frog.webp', 'Frog']),
  life('How does a butterfly grow? Put the pictures in order.', 'It eats and eats, then it sleeps in a little case, and comes out with wings!', ['leaf-eggs.svg', 'Eggs'], ['caterpillar.webp', 'Caterpillar'], ['chrysalis.svg', 'Asleep'], ['butterfly.webp', 'Butterfly']),
];
const order = ({ say, done, cards }: Life): SafariStep => ({ kind: 'order', say, done, cards, start: mixedUp(cards.length) });

/* the water hole */
const DRINKERS: AnimalId[] = ['elephant', 'antelope', 'monkey', 'lion', 'hippo', 'bird'];
const drink = (n: number) => DRINKERS[n % DRINKERS.length];
const pool = (n: number, start: number, change: number, ask = true): SafariStep => ({ kind: 'pool', animal: drink(n), start, change, options: ask ? near(start + change) : null });
const more = (n: number, a: number, b: number, ask: 'more' | 'fewer' | 'by'): SafariStep => {
  const sides = [{ animal: drink(n), n: a }, { animal: drink(n + 1), n: b }] as const;
  return { kind: 'more', sides: ask !== 'by' && n % 2 ? [sides[1], sides[0]] : [...sides], ask, options: ask === 'by' ? near(a - b) : [] };
};
const SIZES: AnimalId[][] = [['bee', 'parrot', 'lion', 'elephant'], ['butterfly', 'frog', 'monkey', 'hippo'], ['cricket', 'tortoise', 'antelope', 'elephant']];
const bySize = (n: number, count: number): SafariStep => {
  const some = SIZES[n % 3];
  return order({ say: BY_SIZE, done: BY_SIZE_DONE, cards: (count === 3 ? [some[0], some[2], some[3]] : some).map(card) });
};

/* caring */
const KEEP: Record<Place, string[]> = {
  savanna: [picture('tortoise'), pic('flower.webp'), picture('antelope')], forest: [picture('monkey'), picture('snail'), pic('flower.webp')],
  river: [picture('frog'), '🌿', picture('fish')], sea: [picture('turtle'), pic('crab.webp'), '🐚'],
};
const TRASH_IDS = Object.keys(TRASH) as TrashId[];
const litter = (n: number, count: number, keep: number): SafariStep => ({ kind: 'litter', place: (['sea', 'savanna', 'forest', 'river'] as const)[n % 4], trash: from(TRASH_IDS, n, count), keep: KEEP[(['sea', 'savanna', 'forest', 'river'] as const)[n % 4]].slice(0, keep), count: null, options: [] });
/** Cleans up, and then says how many of one kind there were. */
const tally = (n: number, count: number, others: number): SafariStep => {
  const [asked, second, third] = from(TRASH_IDS, n, 3);
  const place = (['river', 'sea', 'savanna', 'forest'] as const)[n % 4];
  return { kind: 'litter', place, trash: shuffle([...Array<TrashId>(count).fill(asked), ...from([second, third], 0, others)]), keep: KEEP[place].slice(0, 1), count: asked, options: near(count) };
};
const AGAIN: Kinds = {
  say: 'Can it feed the soil, or can we use it again?',
  bins: [{ label: 'Feeds soil', picture: '🌱' }, { label: 'Use again', picture: '♻️' }],
  items: [
    { picture: pic('peel.svg'), label: 'Banana peel', bin: 0 }, { picture: pic('eggshell.svg'), label: 'Eggshell', bin: 0 }, { picture: '🍂', label: 'Old leaves', bin: 0 },
    { picture: pic('bottle.svg'), label: 'Bottle', bin: 1 }, { picture: pic('can.svg'), label: 'Can', bin: 1 }, { picture: pic('nylon.svg'), label: 'Nylon bag', bin: 1 },
  ],
};
const KIND: { say: string; done: string; options: Card[] }[] = [
  { say: 'You finished your pure water. Where does the sachet go?', done: 'Rubbish goes in the bin, so animals do not eat it.', options: [{ picture: pic('bin.webp'), label: 'In the bin' }, { picture: placePhoto('river'), label: 'In the river' }] },
  { say: 'You see a bird sitting on her eggs. What do you do?', done: 'Look quietly, and let the mother keep her eggs warm.', options: [{ picture: '🤫', label: 'Look quietly' }, { picture: '📣', label: 'Shout' }] },
  { say: 'The tap is dripping. What do you do?', done: 'Turn it off! People, plants and animals all need water.', options: [{ picture: '🚰', label: 'Turn it off' }, { picture: '🏃🏾', label: 'Run away' }] },
  { say: 'We want more trees. What do we do?', done: 'Plant a seed! One day birds will live in your tree.', options: [{ picture: '🌱', label: 'Plant a seed' }, { picture: '🪓', label: 'Cut them down' }] },
];
const kind = (n: number): SafariStep => ({ kind: 'one', say: [KIND[n % 4].say], done: KIND[n % 4].done, options: KIND[n % 4].options });
const HARM: { say: string; done: string; options: Card[] }[] = [
  { say: 'A sea turtle likes to eat jellyfish. Which rubbish looks like one?', done: 'A nylon bag in the sea looks like jellyfish. That is why we keep it out of the water.', options: [{ picture: pic('nylon.svg'), label: 'Nylon bag' }, { picture: pic('can.svg'), label: 'Can' }, { picture: pic('newspaper.webp'), label: 'Newspaper' }] },
  { say: 'If people cut down all the trees, who loses a home?', done: 'Monkeys need trees. When we plant trees, we give them a home.', options: [card('monkey'), card('shark'), card('hippo')] },
  { say: 'Which one keeps the street gutter clear when it rains?', done: 'Clean gutters let the rain flow away, so there is no flood.', options: [{ picture: pic('bin.webp'), label: 'Using a bin' }, { picture: pic('sachet.svg'), label: 'Dropping sachets' }, { picture: pic('bottle.svg'), label: 'Dropping bottles' }] },
];
const harm = (n: number): SafariStep => ({ kind: 'one', say: [HARM[n % 3].say], done: HARM[n % 3].done, options: HARM[n % 3].options });

/** Builds one lesson. Each visit gives other animals and numbers. */
export function buildSafari(game: SafariId, level: Level, visit: number): SafariStep[] {
  const v = visit;
  const at = (...ages: [() => SafariStep[], () => SafariStep[], () => SafariStep[]]) => ages[level]();
  switch (game) {
    case 'sounds': return at(
      () => [hear(v * 4, 2), hear(v * 4 + 1, 2), hear(v * 4 + 2, 3), weather(v, 2)],
      () => [hear(v * 4 + 3, 4), inOrder(v * 4, 2, 0), riddle(RIDDLES, v * 3 + 9, 2, 2), inOrder(v * 4 + 5, 2, 1), weather(v + 1, 3)],
      () => [weather(v + 2, 4), inOrder(v * 4 + 2, 2, 2), inOrder(v * 4 + 6, 3, 0), riddle(NIGHT_RIDDLES, v, 2, 3), inOrder(v * 4 + 9, 3, 1)],
    );
    case 'who': return at(
      () => [spot(v), link(REAL, v * 3, 3, JOIN_REAL, REAL_DONE), peek(v, 2), pairs(v, 3)],
      () => [link(REAL, v * 4 + 2, 4, JOIN_REAL, REAL_DONE), peek(v + 3, 3), riddle(RIDDLES, v * 3, 2, 2), link(SKINS, v, 3, JOIN_SKINS, SKINS_DONE), pairs(v + 1, 4)],
      () => [riddle(RIDDLES, v * 3 + 1, 2, 3), peek(v + 6, 4), link(SKINS, v + 2, 4, JOIN_SKINS, SKINS_DONE), odd(v, 3), pairs(v + 2, 6)],
    );
    case 'tracks': return at(
      () => [maker(v, 1), path(v), same(v + 1), pattern(v, 'ab', 4)],
      () => [maker(v + 2, 2), link(TRACKS, v * 3, 3, JOIN_TRACKS, TRACKS_DONE), path(v + 1), pattern(v + 1, 'abb', 5), pattern(v + 2, 'aab', 4)],
      () => [link(TRACKS, v * 3 + 1, 4, JOIN_TRACKS, TRACKS_DONE), pattern(v, 'abc', 5), maker(v + 4, 3), path(v + 3), pattern(v + 1, 'aabc', 6)],
    );
    case 'nature': return at(
      () => [where(v, 1, 2), home(v, v % 2 ? ['savanna', 'river'] : ['forest', 'sea'], 2), need(v), pairs(v + 3, 3)],
      () => [where(v + 1, 2, 2), home(v, v % 2 ? ['forest', 'river', 'sea'] : ['savanna', 'forest', 'sea'], 2), need(v + 1), link(LIVES, v, 3, JOIN_HOMES, HOMES_DONE)],
      () => [link(LIVES, v, 4, JOIN_HOMES, HOMES_DONE), where(v + 2, 3, 2), home(v, ALL_PLACES, 2), need(v + 2), odd(v + 3, 3)],
    );
    case 'torch': return at(
      () => [torch(v, 2, 1), gather(v, 3, 1), nightSound(v), NIGHT_PATH],
      () => [torch(v + 1, 3, 2), kinds(DAY_NIGHT, v, 2), gather(v + 1, 5, 2), riddle(NIGHT_RIDDLES, v, 2, 2)],
      () => [torch(v + 2, 4, 2), kinds(DAY_NIGHT, v, 3), gather(v + 2, 6, 3), riddle(NIGHT_RIDDLES, v + 1, 2, 3)],
    );
    case 'families': return at(
      () => [order(SHORT_LIVES[v % 3]), kinds(FLY_SWIM, v, 2), odd([2, 0, 4][v % 3], 2), pairs(v + 5, 3)],
      () => [order(LONG_LIVES[v % 2]), kinds(FUR_FEATHERS, v, 3), order(SHORT_LIVES[0]), kinds(FLY_SWIM, v, 3), odd(v, 2)],
      () => [order(LONG_LIVES[(v + 1) % 2]), kinds(EGG_BABY, v, 3), odd(v + 5, 3), kinds(PLANT_MEAT, v, 3), riddle(RIDDLES, v * 3 + 7, 2, 3)],
    );
    case 'pool': return at(
      () => [pool(v, 0, 3 + (v % 3), false), more(v, 5, 2, 'more'), pool(v + 2, 1, 2 + (v % 2), false), bySize(v, 3)],
      () => [pool(v + 1, 3, 2 + (v % 3)), more(v, 6, 4, 'more'), pool(v + 3, 6, -(1 + (v % 3))), more(v + 1, 5 + (v % 2), 3, 'fewer'), bySize(v, 4)],
      () => [pool(v + 2, 5 + (v % 2), 3 + (v % 2)), pool(v + 4, 10, -(3 + (v % 4))), more(v, 7 + (v % 2), 4, 'by'), bySize(v + 1, 4), pool(v + 1, 7, 3 - (v % 2))],
    );
    case 'clean': return at(
      () => [litter(v, 4, 1), { kind: 'scrub', n: 6 }, kind(v), litter(v + 1, 5, 2)],
      () => [litter(v + 2, 6, 3), kinds(AGAIN, v, 2), { kind: 'scrub', n: 8 }, tally(v, 3 + (v % 2), 2), kind(v + 1)],
      () => [tally(v + 1, 4 + (v % 2), 3), kinds(AGAIN, v, 3), harm(v), { kind: 'scrub', n: 10 }, kind(v + 2)],
    );
  }
}

/* ---- what Aunty Ada says ---- */
export const WELCOME = 'Welcome to Safari Land! Play a game, and an animal will come into your book.';
export const FOUND = 'Look, there are animals in your book! Tap one to meet it.';
export const FULL_BOOK = 'Your animal book is full. You are a real explorer!';
export const meet = (id: AnimalId) => [nameSay(id), ANIMALS[id].fact];
export const nameSay = (id: AnimalId) => `${capital(ANIMALS[id].name)}.`;
export const WHO_AM_I = 'Who am I?';
export const WHERE_AM_I = 'Where am I?';
export const WHO_WALKED = 'Who walked here?';
export const findSay = (id: AnimalId) => `Find the ${ANIMALS[id].name}.`;
export const LISTEN = 'Listen! What made that sound?';
export const listenOrder = (n: number) => `Listen to ${word(n)} sounds. Then tap them in the same order.`;
export const IN_ORDER = 'You remembered them in order!';
export const FROM_START = 'Listen again, from the start.';
export const PEEK = 'Who is hiding? Tap to peek.';
export const JOIN_REAL = 'Join each real animal to its picture.';
export const REAL_DONE = 'You know them all!';
export const JOIN_SKINS = 'Whose skin is this? Join them.';
export const SKINS_DONE = 'Every animal has its own special skin!';
export const SAME_PRINT = 'Find the footprint that looks the same.';
export const NEXT_PRINT = 'Look at the footprints. What comes next?';
export const PATTERN_DONE = 'You found the pattern!';
export const JOIN_TRACKS = 'Join each one to its footprint.';
export const TRACKS_DONE = 'You are a good tracker!';
export const HOME = 'Where does it live? Take each animal home.';
export const HOME_DONE = 'Every animal is home!';
export const JOIN_HOMES = 'Join each animal to the place where it lives.';
export const HOMES_DONE = 'Every animal has a home that is right for it.';
export const livesIn = (id: AnimalId, place: Place) => `The ${ANIMALS[id].name} lives in the ${PLACES[place].label.toLowerCase()}.`;
export const DARK = 'It is dark! Move your torch with your finger.';
export const LOOK_ON = 'Not that one. Keep looking!';
export const ALL_FOUND = 'You found everyone who is awake at night!';
export const gatherSay = (id: AnimalId, n: number) => `Shine your torch. Find ${word(n)} ${ANIMALS[id].many}.`;
export const gathered = (id: AnimalId, n: number) => `You found ${word(n)} ${ANIMALS[id].many}!`;
const drinking = (id: AnimalId, n: number) => (n === 1 ? `${capital(word(1))} ${ANIMALS[id].name} is` : `${capital(word(n))} ${ANIMALS[id].many} are`);
export const poolSay = (id: AnimalId, start: number, change: number) => {
  const by = Math.abs(change);
  if (!start) return `The ${ANIMALS[id].many} are thirsty. Tap them to bring them to the water.`;
  return `${drinking(id, start)} drinking. ${capital(word(by))} ${change > 0 ? `more ${by === 1 ? 'comes. Tap it' : 'come. Tap them'}!` : `${by === 1 ? 'goes' : 'go'} home. Tap ${word(by)} to say bye-bye!`}`;
};
export const NOW_HOW_MANY = 'How many are at the water now?';
export const poolDone = (id: AnimalId, start: number, change: number) => (change > 0 && start
  ? `${capital(word(start))} and ${word(change)} make ${word(start + change)}.`
  : change > 0 ? `${drinking(id, change)} drinking.` : `${capital(word(start))} take away ${word(-change)} leaves ${word(start + change)}.`);
export const moreSay = { more: 'Which side has more animals?', fewer: 'Which side has fewer animals?', by: 'How many more are in the top row?' };
export const moreDone = (ask: 'more' | 'fewer' | 'by', a: number, b: number) => (ask === 'by'
  ? `${capital(word(a))} is ${word(a - b)} more than ${word(b)}.`
  : `Yes! ${capital(word(ask === 'more' ? Math.max(a, b) : Math.min(a, b)))} is ${ask === 'more' ? 'more' : 'fewer'} than ${word(ask === 'more' ? Math.min(a, b) : Math.max(a, b))}.`);
export const BY_SIZE = 'Tap them in order. Start with the smallest animal.';
export const BY_SIZE_DONE = 'Smallest to biggest. Perfect!';
export const LITTER = 'Oh no, rubbish! Tap it to put it in the bin.';
export const NOT_RUBBISH = 'That is not rubbish. It lives here!';
export const LITTER_DONE = 'So clean! The animals say thank you.';
export const howMany = (id: TrashId) => `How many ${TRASH[id][1]} did we pick up?`;
export const picked = (id: TrashId, n: number) => `We picked up ${word(n)} ${TRASH[id][1]}.`;
export const SCRUB = 'The river is dirty. Rub it clean with your finger!';
export const SCRUB_DONE = 'The water is clean, and the fish came back!';

export const TAKE_HOME_SAFARI: Record<SafariId, [string, string, string]> = {
  sounds: ['Close your eyes. What can you hear?', 'Make an animal sound, and let someone guess it.', 'Sit outside for one minute. How many sounds do you hear?'],
  who: ['Show someone how a lion walks.', 'Give someone two clues about an animal. Can they guess?', 'Draw an animal, and colour its skin or feathers.'],
  tracks: ['Wet your foot and make a footprint.', 'Make a pattern: clap, stamp, clap, stamp.', 'Make a pattern with stones and leaves. Ask someone what comes next.'],
  nature: ['Look for a bird outside.', 'Find a small insect outside. Look, but do not touch.', 'Draw an animal in the place where it lives.'],
  torch: ['Look at the moon tonight.', 'Listen at night. Can you hear crickets or frogs?', 'Ask a grown-up which animals they hear at night.'],
  families: ['Look at a baby photo of yourself.', 'Tell someone how a frog grows.', 'Name three animals that lay eggs.'],
  pool: ['Count the people in your home.', 'Drink some water, just like the elephants.', 'Put six stones down and take two away. How many are left?'],
  clean: ['Put one piece of rubbish in the bin.', 'Turn off a tap or a light that nobody is using.', 'Use an old bottle to make something new.'],
};

/** Every sentence a step can say. */
export function linesOf(s: SafariStep): string[] {
  const upTo = (n: number) => Array.from({ length: n }, (_, i) => countSay(i + 1));
  switch (s.kind) {
    case 'path': return [s.say];
    case 'hear': return s.play.length > 1 ? [listenOrder(s.play.length), FROM_START, IN_ORDER] : [LISTEN, SOUNDS[s.play[0]].done];
    case 'peek': return [PEEK, ANIMALS[s.animal].fact];
    case 'trail': return [s.say, s.done];
    case 'home': return [HOME, HOME_DONE, ...s.items.flatMap((i) => [livesIn(i.animal, i.place), nameSay(i.animal)])];
    case 'torch': return [DARK, LOOK_ON, ALL_FOUND, ...s.find.flatMap((id) => [findSay(id), nameSay(id)])];
    case 'gather': return [gatherSay(s.animal, s.n), gathered(s.animal, s.n), LOOK_ON, ...upTo(s.n)];
    case 'pool': return [poolSay(s.animal, s.start, s.change), poolDone(s.animal, s.start, s.change), NOW_HOW_MANY, ...upTo(Math.max(s.start + s.change, -s.change))];
    case 'more': return [moreSay[s.ask], moreDone(s.ask, s.sides[0].n, s.sides[1].n)];
    case 'litter': return [LITTER, NOT_RUBBISH, LITTER_DONE, ...upTo(s.trash.length), ...(s.count ? [howMany(s.count), picked(s.count, s.trash.filter((t) => t === s.count).length)] : [])];
    case 'scrub': return [SCRUB, SCRUB_DONE];
    default: return sharedLines(s);
  }
}

export function allLines(): string[] {
  const lines = new Set<string>([WELCOME, FOUND, FULL_BOOK, ...BOOK.flatMap(meet), ...Object.values(TAKE_HOME_SAFARI).flat()]);
  for (let visit = 0; visit < 60; visit++) {
    for (const level of [0, 1, 2] as Level[]) {
      for (const { id } of SAFARI_GAMES) for (const step of buildSafari(id, level, visit)) linesOf(step).forEach((line) => lines.add(line));
    }
  }
  return [...lines];
}
