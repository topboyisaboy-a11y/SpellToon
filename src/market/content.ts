// The market trip: what is for sale, today's dish, and every sentence said at the stalls.
// Clips are looked up by their text, so after changing a sentence run tools/school-voice.py.
import { NOT_THAT, Word, countSay, word } from '../school/content.ts';
import type { Fact, Level } from '../school/content.ts';
import { ITEMS, mixedUp, shuffle } from './goods.ts';
import type { Card, ItemId } from './goods.ts';
import { TAKE_HOME_MORE, buildMore, moreLines } from './more.ts';
import type { MoreStallId, MoreStep } from './more.ts';
import { TAKE_HOME_OLD, buildOld, oldLines } from './old.ts';
import type { OldId, OldStep } from './old.ts';

export type StallId = 'naira' | 'measure' | 'kitchen' | MoreStallId;
/** Every lesson in the market: the six stalls and the nine games below them. */
export type LessonId = StallId | OldId;

export const STALLS: { id: StallId; title: string; emoji: string; description: string; color: string }[] = [
  { id: 'veg', title: 'Pepper and Tomato', emoji: '🍅', description: 'Sort and count the vegetables.', color: '#e8483f' },
  { id: 'naira', title: 'Naira Shop', emoji: '₦', description: 'Buy food and pay with naira.', color: '#16a56b' },
  { id: 'measure', title: 'Measuring Stall', emoji: '⚖️', description: 'Pour, fill and weigh.', color: '#37a6e6' },
  { id: 'kitchen', title: "Mama's Kitchen", emoji: '🍲', description: 'Cook what you bought.', color: '#f47745' },
  { id: 'cloth', title: 'Cloth Stall', emoji: '🧵', description: 'Patterns and dressing up.', color: '#9675d8' },
  { id: 'list', title: 'Remember My List', emoji: '📝', description: 'A game for your memory.', color: '#f2b632' },
];

export { ITEMS };
export type { Card, ItemId };
export interface Dish {
  name: string;
  /** Pictures of the finished meal. */
  plate: string[];
  shop: [ItemId, ItemId, ItemId];
  grain: 'rice' | 'beans' | 'garri';
  vessel: 'pot' | 'bowl';
  /** The colour it turns when it is stirred. */
  colour: string;
  mix: ItemId[];
  /** Said when the stirring is done. */
  cooked: string;
  order: { say: string; cards: Card[]; done: string };
  journey: { say: string; cards: Card[]; done: string };
  asks: [Ask, Ask];
}
interface Ask { say: string; done: string; choices: Fact['choices'] }

export const DISHES: Dish[] = [
  {
    name: 'jollof rice', plate: ['jollof.webp'], shop: ['tomatoes', 'peppers', 'onions'], grain: 'rice', vessel: 'pot', colour: '#d9481f',
    mix: ['tomatoes', 'peppers', 'onions', 'rice'],
    cooked: 'It smells so good! Only a grown-up touches the hot pot.',
    order: {
      say: 'How do we make jollof rice? Put the pictures in order.',
      cards: [{ picture: 'tomatoes.webp', label: 'Wash' }, { picture: 'sauce.webp', label: 'Cook the stew' }, { picture: 'rice.webp', label: 'Add rice' }, { picture: 'jollof.webp', label: 'Eat' }],
      done: 'First the stew, then the rice, then we eat!',
    },
    journey: {
      say: 'Where does rice come from? Put the pictures in order.',
      cards: [{ picture: '🌱', label: 'Plant' }, { picture: '🌾', label: 'Harvest' }, { picture: 'rice.webp', label: 'Bag of rice' }, { picture: 'jollof.webp', label: 'Jollof rice' }],
      done: 'Farmers grow rice, and then we cook it.',
    },
    asks: [
      { say: 'What makes jollof rice red?', done: 'Tomatoes and peppers make jollof rice red.', choices: [{ label: 'Tomatoes', image: 'tomatoes.webp' }, { label: 'Bananas', image: 'bananas.webp' }, { label: 'Coconut', image: 'coconut.webp' }] },
      { say: 'Which one grows on a farm in wet soil?', done: 'Rice plants love wet soil.', choices: [{ label: 'Rice', image: 'rice.webp' }, { label: 'Fish', image: 'fish.webp' }, { label: 'Meat pie', image: 'meat-pie.webp' }] },
    ],
  },
  {
    name: 'akara', plate: ['akara.webp'], shop: ['onions', 'peppers', 'groundnut-oil'], grain: 'beans', vessel: 'bowl', colour: '#dcbf94',
    mix: ['beans', 'onions', 'peppers'],
    cooked: 'Now a grown-up fries the akara in hot oil.',
    order: {
      say: 'How do we make akara? Put the pictures in order.',
      cards: [{ picture: 'beans.webp', label: 'Beans' }, { picture: 'bean-paste.webp', label: 'Blend' }, { picture: 'groundnut-oil.webp', label: 'Fry in oil' }, { picture: 'akara.webp', label: 'Eat' }],
      done: 'We blend the beans, fry them, and eat!',
    },
    journey: {
      say: 'Where does akara come from? Put the pictures in order.',
      cards: [{ picture: '🌱', label: 'Bean plant' }, { picture: 'beans.webp', label: 'Beans' }, { picture: 'bean-paste.webp', label: 'Bean paste' }, { picture: 'akara.webp', label: 'Akara' }],
      done: 'Akara starts as beans on a farm.',
    },
    asks: [
      { say: 'What is akara made from?', done: 'Akara is made from beans.', choices: [{ label: 'Beans', image: 'beans.webp' }, { label: 'Yam', image: 'yam.webp' }, { label: 'Fish', image: 'fish.webp' }] },
      { say: 'Beans help your body to do what?', done: 'Beans help your body to grow strong.', choices: [{ label: 'Grow strong', emoji: '💪🏾' }, { label: 'Fly', emoji: '✈️' }, { label: 'Turn green', emoji: '🟢' }] },
    ],
  },
  {
    name: 'eba and green soup', plate: ['eba.webp', 'efo.webp'], shop: ['leaves', 'palm-oil', 'fish'], grain: 'garri', vessel: 'pot', colour: '#7d8a2c',
    mix: ['palm-oil', 'leaves', 'fish'],
    cooked: 'The soup is ready. A grown-up mixes the garri with hot water to make eba.',
    order: {
      say: 'How do we make eba? Put the pictures in order.',
      cards: [{ picture: 'garri.webp', label: 'Garri' }, { picture: '♨️', label: 'Hot water' }, { picture: 'eba.webp', label: 'Eba' }, { picture: 'efo.webp', label: 'Eat with soup' }],
      done: 'Garri and hot water make eba!',
    },
    journey: {
      say: 'Where does eba come from? Put the pictures in order.',
      cards: [{ picture: '🌱', label: 'Plant' }, { picture: 'cassava.webp', label: 'Cassava roots' }, { picture: 'garri.webp', label: 'Garri' }, { picture: 'eba.webp', label: 'Eba' }],
      done: 'Cassava roots become garri, and garri becomes eba.',
    },
    asks: [
      { say: 'What colour is palm oil?', done: 'Palm oil is red. It comes from the palm tree.', choices: [{ label: 'Red', emoji: '🔴' }, { label: 'Blue', emoji: '🔵' }, { label: 'White', emoji: '⚪' }] },
      { say: 'Which part of the cassava plant makes garri?', done: 'Garri is made from the roots. They grow under the ground.', choices: [{ label: 'The roots', image: 'cassava.webp' }, { label: 'The leaves', emoji: '🍃' }, { label: 'The flower', emoji: '🌼' }] },
    ],
  },
];
export const dishFor = (trip: number) => DISHES[trip % DISHES.length];
/** The things on the list that the vegetable stall sells. The Naira Shop sells the rest. */
export const vegetables = (dish: Dish) => dish.shop.slice(0, 2).filter((item) => item !== 'palm-oil');
export const shoppingList = (dish: Dish): ItemId[] => [...dish.shop, dish.grain];

const TREATS: ItemId[] = ['puff-puff', 'bananas', 'chin-chin', 'meat-pie', 'coconut'];

/* ---- one lesson at a stall ---- */
export type NoteValue = 1 | 2 | 5; // in hundreds of naira
export type MarketStep =
  | { kind: 'match'; item: ItemId; note: NoteValue }
  | { kind: 'pay'; item: ItemId; price: number; purse: NoteValue[]; slots: boolean }
  | { kind: 'price'; items: { item: ItemId; price: number }[]; cost: number }
  | { kind: 'total'; items: { item: ItemId; price: number }[]; options: number[] }
  | { kind: 'change'; item: ItemId; price: number; given: 5 | 10 }
  | { kind: 'jars'; ask: keyof typeof JARS; levels: number[]; grain: Dish['grain'] }
  | { kind: 'fill'; capacity: number; target: number; half: boolean; grain: Dish['grain'] }
  | { kind: 'howmany'; capacity: number; options: number[]; grain: Dish['grain'] }
  | { kind: 'scale'; pair: number; flip: boolean }
  | { kind: 'wash' }
  | { kind: 'mix'; dish: Dish; table: ItemId[]; named: boolean; brought: boolean }
  | { kind: 'stir'; dish: Dish }
  | { kind: 'serve'; dish: Dish }
  | MoreStep
  | OldStep;

const HUNDREDS = (n: number): NoteValue[] => Array(n).fill(1);

/** Prices are play prices in whole hundreds, so paying is counting. */
const PRICES = [[3, 5, 4, 6], [4, 6, 2, 5], [5, 3, 6, 4]];

/** Things to weigh. The balloon shows that big does not mean heavy. */
export const WEIGH: { heavy: Card; light: Card; why: string }[] = [
  { heavy: { picture: 'rice.webp', label: 'Bag of rice' }, light: { picture: 'onions.webp', label: 'Onions' }, why: 'The bag of rice goes down. It is heavier.' },
  { heavy: { picture: 'yam.webp', label: 'Yam' }, light: { picture: 'peppers.webp', label: 'Peppers' }, why: 'The yam goes down. It is heavier.' },
  { heavy: { picture: '🥭', label: 'Mango' }, light: { picture: '🎈', label: 'Big balloon' }, why: 'The balloon is bigger, but the mango is heavier!' },
  { heavy: { picture: 'coconut.webp', label: 'Coconut' }, light: { picture: 'leaves.webp', label: 'Green leaves' }, why: 'The coconut goes down. It is heavier.' },
];

export function buildStall(stall: LessonId, level: Level, visit: number, dish: Dish, basket: ItemId[]): MarketStep[] {
  if (stall === 'veg' || stall === 'cloth' || stall === 'list') return buildMore(stall, level, visit);
  if (stall !== 'naira' && stall !== 'measure' && stall !== 'kitchen') return buildOld(stall, level, visit);
  const { grain } = dish;
  if (stall === 'naira') {
    // what the vegetable stall already sold is not bought again: a treat takes its place
    const needed = dish.shop.filter((item) => !basket.includes(item));
    const treats = TREATS.map((_, n) => TREATS[(visit * 2 + n) % TREATS.length]);
    const goods = [...(needed.length ? needed : dish.shop), ...treats];
    const [a, b, c] = goods;
    const treat = (n: number) => goods[3 + n];
    const p = PRICES[visit % PRICES.length];
    const pay = (item: ItemId, price: number, slots = false): MarketStep => (
      { kind: 'pay', item, price, slots, purse: HUNDREDS(slots ? price : price + 2) });
    if (level === 0) {
      return [
        { kind: 'match', item: a, note: 1 }, { kind: 'match', item: b, note: 5 }, { kind: 'match', item: c, note: 2 },
        pay(treat(0), 2, true), pay(treat(1), 3, true),
      ];
    }
    if (level === 1) {
      return [
        pay(a, p[0]), pay(b, p[1]),
        { kind: 'price', items: shuffle([{ item: treat(0), price: p[2] }, { item: treat(1), price: p[2] + 2 }, { item: treat(2), price: p[2] - 1 }]), cost: p[2] },
        pay(c, p[2]), pay(treat(0), p[3]),
      ];
    }
    const total = (x: ItemId, xp: number, y: ItemId, yp: number): MarketStep => (
      { kind: 'total', items: [{ item: x, price: xp }, { item: y, price: yp }], options: shuffle([xp + yp, xp + yp + 1, xp + yp - 1]) });
    return [
      total(a, p[0], b, p[2]),
      { kind: 'pay', item: c, price: p[3] + 2, slots: false, purse: [5, 5, 2, 2, 1, 1, 1] },
      { kind: 'change', item: treat(0), price: 3 - (visit % 2), given: 5 },
      total(treat(1), p[1], treat(2), 3),
      { kind: 'change', item: treat(1), price: 6 + (visit % 3), given: 10 },
    ];
  }
  if (stall === 'measure') {
    const fill = (target: number, capacity: number): MarketStep => ({ kind: 'fill', target, capacity, half: level === 2, grain });
    const jars = (ask: keyof typeof JARS, levels: number[]): MarketStep => ({ kind: 'jars', ask, levels: shuffle(levels), grain });
    const howmany = (capacity: number): MarketStep => (
      { kind: 'howmany', capacity, grain, options: shuffle([capacity, capacity + 1, capacity - 1]) });
    const scale = (n: number): MarketStep => ({ kind: 'scale', pair: (visit + n) % 2, flip: Math.random() < 0.5 });
    if (level === 0) return [jars('full', [1, 0.5, 0]), fill(2 + (visit % 2), 5), jars('empty', [0, 1, 0.5]), fill(4 - (visit % 2), 5), jars('most', [0.8, 0.25, 0.45])];
    if (level === 1) return [fill(5 + (visit % 2), 8), howmany(4 + (visit % 2)), jars('least', [0.25, 0.6, 0.9]), fill(7 + (visit % 2), 10), howmany(7 - (visit % 2))];
    return [
      scale(0), fill(2 + (visit % 2), 4 + 2 * (visit % 2)), scale(1),
      fill(4 + (visit % 2), 8 + 2 * (visit % 2)), { kind: 'scale', pair: 2 + (visit % 2), flip: Math.random() < 0.5 },
    ];
  }
  const wrong = TREATS.slice(0, level === 0 ? 1 : 3);
  const mix: MarketStep = { kind: 'mix', dish, table: shuffle([...dish.mix, ...wrong]), named: level < 2, brought: !shoppingList(dish).every((item) => basket.includes(item)) };
  const order = (o: Dish['order'], count = 4): MarketStep => ({ kind: 'order', ...o, start: mixedUp(count) });
  return [
    ...(level === 0 ? [{ kind: 'wash' } as MarketStep] : []),
    mix, { kind: 'stir', dish },
    ...(level === 1 ? [order(dish.order), { kind: 'ask', ask: dish.asks[0] } as MarketStep] : []),
    ...(level === 2 ? [order(dish.journey), { kind: 'ask', ask: dish.asks[1] } as MarketStep] : []),
    { kind: 'serve', dish },
  ];
}

/* ---- what Aunty Ada says ---- */
export const JARS = {
  full: { say: 'Which jar is full?', done: 'This jar is full to the top.' },
  empty: { say: 'Which jar is empty?', done: 'This jar is empty. There is nothing inside.' },
  most: { say: 'Which jar has the most?', done: 'This jar has the most.' },
  least: { say: 'Which jar has the least?', done: 'This jar has the least.' },
};
export const welcome = (dish: Dish) => `Welcome to the market! Today we will cook ${dish.name}.`;
export const FILL_BASKET = 'Visit the stalls to fill your basket.';
export const LETS_COOK = 'Your basket is full. Let us cook!';
export const buySay = (item: ItemId) => `Buy the ${ITEMS[item]}.`;
export const SAME_NOTE = 'Find the same note.';
/** Prices are held in hundreds: 3 is three hundred, 10 is one thousand. */
export const naira = (n: number) => (n >= 10 ? `one thousand${n > 10 ? ` ${word(n - 10)} hundred` : ''}` : `${word(n)} hundred`);
export const symbol = (n: number) => `₦${(n * 100).toLocaleString('en')}`;
const Naira = (n: number) => naira(n)[0].toUpperCase() + naira(n).slice(1);
export const priceSay = (n: number) => `The price is ${naira(n)} naira.`;
export const moneySay = (n: number) => `${Naira(n)}.`;
export const paid = (n: number) => `${Naira(n)} naira. Thank you!`;
export const TOO_LITTLE = 'That is not enough. Add another note.';
export const TOO_MUCH = 'That is too much. Tap a note to take it back.';
export const findPrice = (n: number) => `Which one costs ${naira(n)} naira?`;
export const TOTAL = 'Buy both. How much is that together?';
export const TOTAL_HINT = 'Not quite. Count all the notes.';
export const totalDone = (a: number, b: number) => `${Naira(a)} and ${naira(b)} make ${naira(a + b)}.`;
export const customerGives = (n: number) => `The customer gives ${naira(n)} naira.`;
export const GIVE_CHANGE = 'Give the change.';
export const changeDone = (given: number, price: number) => `${Naira(given)} take away ${naira(price)} leaves ${naira(given - price)}.`;
export const pourSay = (n: number, grain: string) => `Pour ${word(n)} cups of ${grain}.`;
export const halfSay = (n: number) => `This jar holds ${word(n)} cups. Fill half of it.`;
export const pourDone = (n: number, grain: string) => `${Word(n)} cups of ${grain}!`;
export const halfDone = (n: number) => `${Word(n / 2)} is half of ${word(n)}.`;
export const POUR_MORE = 'Not yet. Pour some more.';
export const POUR_LESS = 'That is too much. Tap the jar to take a cup out.';
export const HOW_MANY = 'How many cups fill the jar? Pour and count.';
export const HOW_MANY_NOW = 'The jar is full! How many cups was that?';
export const cupsDone = (n: number) => `${Word(n)} cups fill the jar.`;
export const HEAVIER = 'Which one is heavier? Guess first!';
export const WASH = 'First, wash your hands! Rub all the dirt away.';
export const WASH_DONE = 'Clean hands! We always wash with soap and water.';
export const BROUGHT = 'I brought the rest from the market.';
export const putSay = (item: ItemId, vessel: string) => `Put the ${ITEMS[item]} in the ${vessel}.`;
export const findAll = (dish: Dish) => `Find ${word(dish.mix.length)} things we need for ${dish.mix.length === 3 && dish.vessel === 'pot' ? 'the soup' : dish.name}.`;
export const NOT_IN_THIS = 'We do not need that one today.';
export const stirSay = (vessel: string) => `Stir the ${vessel}, round and round!`;
export const NOT_YET = 'Something else comes first. Try again!';
export const serveSay = 'The food is ready. Tap the lid!';
export const served = (dish: Dish) => `We made ${dish.name}!`;

export const TAKE_HOME: Record<LessonId, [string, string, string]> = {
  ...TAKE_HOME_MORE,
  ...TAKE_HOME_OLD,
  naira: ['Ask a grown-up to show you a naira note.', 'Next time you go shopping, find a price and read it.', 'Help someone at home count the change.'],
  measure: ['Fill a cup with water, then pour it out.', 'Count how many cups of water fill a bowl.', 'Hold two things at home. Which one is heavier?'],
  kitchen: ['Help someone wash the vegetables.', 'Ask someone at home how they cook your favourite food.', 'Ask someone at home where your food comes from.'],
};

export function allLines(): string[] {
  const lines = new Set<string>([
    ...moreLines(),
    ...oldLines(),
    FILL_BASKET, LETS_COOK, SAME_NOTE, TOO_LITTLE, TOO_MUCH, TOTAL, TOTAL_HINT, GIVE_CHANGE, POUR_MORE, POUR_LESS, HOW_MANY, HOW_MANY_NOW,
    HEAVIER, WASH, WASH_DONE, BROUGHT, NOT_IN_THIS, NOT_YET, NOT_THAT, serveSay, stirSay('pot'), stirSay('bowl'),
    ...Object.values(JARS).flatMap((j) => [j.say, j.done]), ...WEIGH.map((w) => w.why), ...Object.values(TAKE_HOME).flat(),
    ...DISHES.flatMap((d) => [welcome(d), d.cooked, d.order.say, d.order.done, d.journey.say, d.journey.done, served(d), findAll(d),
      ...d.asks.flatMap((a) => [a.say, a.done]), ...d.mix.map((i) => putSay(i, d.vessel))]),
    ...Array.from({ length: 17 }, (_, i) => moneySay(i + 1)), ...Array.from({ length: 12 }, (_, i) => countSay(i + 1)),
  ]);
  // walk through every lesson a child can meet, so that no sentence is left without a voice
  for (let visit = 0; visit < 30; visit++) {
    for (const dish of DISHES) {
      for (const level of [0, 1, 2] as Level[]) {
        for (const stall of ['naira', 'measure'] as StallId[]) {
          for (const s of [...buildStall(stall, level, visit, dish, []), ...buildStall(stall, level, visit, dish, vegetables(dish))]) {
            if (s.kind === 'match') [buySay(s.item), paid(s.note)].forEach((l) => lines.add(l));
            if (s.kind === 'pay') [buySay(s.item), priceSay(s.price), paid(s.price)].forEach((l) => lines.add(l));
            if (s.kind === 'price') lines.add(findPrice(s.cost)).add(paid(s.cost));
            if (s.kind === 'total') lines.add(totalDone(s.items[0].price, s.items[1].price));
            if (s.kind === 'change') [customerGives(s.given), changeDone(s.given, s.price)].forEach((l) => lines.add(l));
            if (s.kind === 'fill') (s.half ? [halfSay(s.capacity), halfDone(s.capacity)] : [pourSay(s.target, s.grain), pourDone(s.target, s.grain)]).forEach((l) => lines.add(l));
            if (s.kind === 'howmany') lines.add(cupsDone(s.capacity));
          }
        }
      }
    }
  }
  return [...lines];
}
