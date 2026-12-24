// Fun Park. Every picture, question and spoken sentence of its twelve games is here.
// After a change, run tools/school-voice.py so that Aunty Ada can say the new lines.
import { PHOTOS } from './photos.ts';
import type { PhotoId } from './photos.ts';
import { BUILD_ART, artLines } from './art.ts';
import type { ArtId, ArtStep, PaintId } from './art.ts';
import { MODELS, SHAPES, shapePic } from './shapes.ts';
import type { ModelId, ShapeId } from './shapes.ts';
import { word } from '../school/content.ts';
import type { Level } from '../school/content.ts';
import { capital, mixedUp, shuffle } from '../market/goods.ts';
import type { Card } from '../market/goods.ts';
import { linesOf as sharedLines } from '../market/old.ts';
import type { OldStep } from '../market/old.ts';

export type FunId = ArtId | 'jigsaw' | 'memory' | 'shapes' | 'rhythm' | 'hop' | 'seeds' | 'goal' | 'stop';
const pic = (file: string) => `fun/${file}`;

export const FUN_GAMES: { id: FunId; title: string; emoji: string; description: string; picture: string; color: string }[] = [
  { id: 'jigsaw', title: 'Picture Puzzle', emoji: '🧩', description: 'Put real photos back together.', picture: pic('puzzle_piece.webp'), color: '#37a6e6' },
  { id: 'memory', title: 'Memory Cards', emoji: '🃏', description: 'Watch well, and remember.', picture: pic('bowl.svg'), color: '#e95c5c' },
  { id: 'shapes', title: 'Shape Puzzles', emoji: '🔷', description: 'Build pictures from shapes.', picture: pic('kite.webp'), color: '#16a56b' },
  { id: 'rhythm', title: 'Rhythm Beats', emoji: '🥁', description: 'Play the drums and copy the beat.', picture: pic('drum.svg'), color: '#f47745' },
  { id: 'hop', title: 'Hopscotch', emoji: '👟', description: 'Hop on the numbers.', picture: 'story/tobi-happy-up.svg', color: '#9675d8' },
  { id: 'seeds', title: 'Seeds and Stones', emoji: '🌰', description: 'Think first, then move.', picture: pic('board.svg'), color: '#b8742f' },
  { id: 'goal', title: 'Football Fun', emoji: '⚽', description: 'Aim, kick and score a goal.', picture: pic('soccer_ball.webp'), color: '#2f9e44' },
  { id: 'stop', title: 'Stop and Go', emoji: '🚦', description: 'Dance, drive and stop in time.', picture: pic('light.svg'), color: '#ef476f' },
];
/** The Art Corner. It stands on its own in the hall, with the child's gallery. */
export const ART_GAMES: typeof FUN_GAMES = [
  { id: 'colour', title: 'Colouring Book', emoji: '🖍️', description: 'Fill the pictures with colour.', picture: pic('crayon.webp'), color: '#f0527d' },
  { id: 'draw', title: 'Drawing Board', emoji: '✏️', description: 'Draw anything you can think of.', picture: pic('pencil.webp'), color: '#37a6e6' },
  { id: 'trace', title: 'Trace and Draw', emoji: '〰️', description: 'Follow the lines and make a picture.', picture: pic('paintbrush.webp'), color: '#16a56b' },
  { id: 'mix', title: 'Play with Colours', emoji: '🎨', description: 'Mix, splash and make new colours.', picture: pic('artist_palette.webp'), color: '#f28c28' },
];
export const ALL_GAMES = [...FUN_GAMES, ...ART_GAMES];

/** The child's own park. Every finished game brings one more thing: where it stands, in parts of a hundred. */
export const RIDES: { picture: string; name: string; x: number; y: number; w: number; move: 'spin' | 'jump' | 'ride' | 'sway' }[] = [
  { picture: pic('ferris_wheel.webp'), name: 'big wheel', x: 22, y: 60, w: 27, move: 'sway' },
  { picture: pic('balloon.webp'), name: 'balloon', x: 44, y: 38, w: 9, move: 'jump' },
  { picture: pic('circus_tent.webp'), name: 'tent', x: 77, y: 62, w: 25, move: 'jump' },
  { picture: pic('locomotive.webp'), name: 'train', x: 15, y: 90, w: 18, move: 'ride' },
  { picture: pic('carousel_horse.webp'), name: 'horse ride', x: 49, y: 68, w: 17, move: 'jump' },
  { picture: pic('kite.webp'), name: 'kite', x: 58, y: 27, w: 12, move: 'sway' },
  { picture: pic('soccer_ball.webp'), name: 'ball', x: 40, y: 93, w: 8, move: 'spin' },
  { picture: pic('roller_coaster.webp'), name: 'roller coaster', x: 88, y: 88, w: 21, move: 'ride' },
  { picture: pic('drum.svg'), name: 'drum', x: 61, y: 90, w: 11, move: 'jump' },
  { picture: pic('ice_cream.webp'), name: 'ice cream', x: 73, y: 88, w: 8, move: 'sway' },
  { picture: pic('trophy.webp'), name: 'cup', x: 30, y: 82, w: 11, move: 'jump' },
  { picture: pic('fireworks.svg'), name: 'fireworks', x: 88, y: 26, w: 17, move: 'spin' },
];

/* ---- steps ---- */
export type LampId = 'red' | 'yellow' | 'green' | 'blue';
export const LAMPS: LampId[] = ['red', 'yellow', 'green', 'blue'];
export type InstrumentId = 'drum' | 'shekere' | 'gong' | 'flute' | 'pot';
/** One hit of an instrument: when (in beats), how loud and how high. */
export interface Hit { on: InstrumentId; at: number; loud?: number; high?: number }
export interface Answer { label: string; paint?: PaintId; picture?: string; seeds?: number; side?: 'left' | 'right'; right: boolean }
/** What a question shows above its answers. */
export type Show =
  | { row: string[] }
  | { half: string }
  | { model: ModelId }
  | { score: [number, number] }
  | { seeds: number }
  | { text: string }
  | { sound: Hit[]; beat: number };
export type Act = 'nose' | 'ear' | 'eyes' | 'wave' | 'foot' | 'clap';
export interface Kick { say: string; targets: { label: string; color?: string }[]; right: number }

export type FunStep =
  | ArtStep
  | Extract<OldStep, { kind: 'one' | 'link' | 'order' | 'pairs' }>
  | { kind: 'quiz'; say: string[]; done: string[]; show?: Show; options: Answer[] }
  | { kind: 'jigsaw'; photo: PhotoId; cols: number; rows: number; start: number[]; help: boolean }
  | { kind: 'turn'; photo: PhotoId; cols: number; rows: number; start: number[] }
  | { kind: 'lights'; rounds: LampId[][]; back: boolean }
  | { kind: 'cups'; swaps: number; speed: number; rounds: number }
  | { kind: 'fit'; model: ModelId; start: number[] }
  | { kind: 'band'; players: InstrumentId[] }
  | { kind: 'copy'; pads: InstrumentId[]; rounds: number[][] }
  | { kind: 'pulse'; on: InstrumentId; beat: number; beats: number }
  /** `path` is the squares to hop on, in order. `from` is where the child stands. */
  | { kind: 'hop'; say: string; done: string; from: number; last: number; path: number[]; answer: boolean }
  | { kind: 'sow'; holes: number[]; from: number; guess: boolean }
  | { kind: 'three'; clever: number }
  | { kind: 'kick'; kicks: Kick[] }
  | { kind: 'power'; goals: number; speed: number; wide: number }
  | { kind: 'dance'; steps: number; turned: boolean }
  | { kind: 'drive'; yellow: boolean }
  | { kind: 'says'; orders: { act: Act; says: boolean }[]; acts: Act[] }
  | { kind: 'flip'; shown: ('sun' | 'moon')[] };

const from = <T,>(list: T[], start: number, count: number) => Array.from({ length: count }, (_, i) => list[(start + i) % list.length]);
/** The first answer is the right one; they are mixed before they are shown. */
const mix = (options: Omit<Answer, 'right'>[]): Answer[] => shuffle(options.map((o, i) => ({ ...o, right: i === 0 })));
const quiz = (say: string | string[], done: string, options: Omit<Answer, 'right'>[], show?: Show): FunStep => ({ kind: 'quiz', say: [say].flat(), done: [done], show, options: mix(options) });
/** The right number and its neighbours, in counting order. */
function numbers(right: number, count: number, low = 0): Answer[] {
  const first = Math.max(low, right - Math.floor(Math.random() * count));
  return Array.from({ length: count }, (_, i) => ({ label: String(first + i), right: first + i === right }));
}

/* ---- picture puzzle ---- */
const JIGSAW: PhotoId[] = ['danfo', 'elephant', 'market', 'monkey', 'lagos', 'turtle', 'durbar', 'lion', 'abuja', 'parrot', 'jollof', 'hippo'];
const photo = (n: number) => JIGSAW[n % JIGSAW.length];
const jigsaw = (n: number, cols: number, rows: number, help: boolean): FunStep => ({ kind: 'jigsaw', photo: photo(n), cols, rows, start: mixedUp(cols * rows), help });
const turn = (n: number, cols: number, rows: number): FunStep => ({ kind: 'turn', photo: photo(n), cols, rows, start: Array.from({ length: cols * rows }, (_, i) => (i % 4 === 3 ? 0 : 1 + Math.floor(Math.random() * 3))) });
const HALVES = ['butterfly', 'mango', 'football', 'fish', 'drum', 'flower', 'car', 'tortoise'] as const;
const halfPic: Record<(typeof HALVES)[number], string> = {
  butterfly: 'safari/butterfly.webp', mango: 'farm/mango.svg', football: pic('soccer_ball.webp'), fish: 'safari/fish.webp', drum: pic('drum.svg'),
  flower: 'safari/flower.webp', car: pic('automobile.webp'), tortoise: 'safari/tortoise.webp',
};
export const OTHER_HALF = 'Find the other half.';
const half = (n: number, count: number): FunStep => {
  const some = from([...HALVES], n * 3, count);
  return quiz(OTHER_HALF, `Yes! Two halves make one whole ${some[0]}.`, some.map((id) => ({ label: '', picture: halfPic[id], side: 'right' as const })), { half: halfPic[some[0]] });
};

/* ---- memory ---- */
const TOYS: Card[] = [
  { picture: pic('balloon.webp'), label: 'Balloon' }, { picture: pic('kite.webp'), label: 'Kite' }, { picture: pic('soccer_ball.webp'), label: 'Football' },
  { picture: pic('drum.svg'), label: 'Drum' }, { picture: pic('ice_cream.webp'), label: 'Ice cream' }, { picture: pic('locomotive.webp'), label: 'Train' },
  { picture: pic('ferris_wheel.webp'), label: 'Big wheel' }, { picture: pic('trophy.webp'), label: 'Cup' }, { picture: pic('automobile.webp'), label: 'Car' },
  { picture: pic('shekere.svg'), label: 'Shekere' }, { picture: 'market/puff-puff.webp', label: 'Puff-puff' }, { picture: pic('circus_tent.webp'), label: 'Tent' },
];
const pairs = (n: number, count: number): FunStep => ({ kind: 'pairs', cards: from(TOYS, n * 5, count) });
/** Lamps in a mixed order, never the same one twice in a row. */
function flashes(length: number): LampId[] {
  const list: LampId[] = [];
  while (list.length < length) list.push(shuffle(LAMPS.filter((lamp) => lamp !== list.at(-1)))[0]);
  return list;
}
/** Every round is the last one with one more light, so there is only one new thing to remember. */
const lights = (first: number, last: number, back = false): FunStep => {
  const whole = flashes(last);
  return { kind: 'lights', back, rounds: Array.from({ length: last - first + 1 }, (_, i) => whole.slice(0, first + i)) };
};
export const LIGHTS = 'Watch the lights. Then tap them in the same order.';
export const LIGHTS_BACK = 'Watch the lights. Then tap them backwards. Start with the last one!';
export const LIGHTS_DONE = 'You remembered every light!';
export const WATCH_AGAIN = 'Not quite. Watch again.';
export const YOUR_TURN = 'Now it is your turn.';
export const CUPS = 'Keep your eyes on the ball. Where does it go?';
export const WHERE_BALL = 'Where is the ball?';
export const CUPS_DONE = 'You have sharp eyes!';
export const NOT_HERE = 'It is not here. Look, it was there. Watch again.';

/* ---- shapes ---- */
const MODEL_SETS: [ModelId[], ModelId[], ModelId[]] = [
  ['house', 'flag', 'icecream', 'fish'],
  ['danfo', 'boat', 'kite', 'tree', 'rocket'],
  ['robot', 'castle', 'train', 'danfo', 'rocket'],
];
const fit = (level: Level, n: number): FunStep => {
  const model = MODEL_SETS[level][n % MODEL_SETS[level].length];
  return { kind: 'fit', model, start: mixedUp(MODELS[model].parts.length) };
};
const shapeCard = (id: ShapeId): Card => ({ picture: shapePic(id), label: capital(SHAPES[id].name) });
const FIND: ShapeId[][] = [['circle', 'square', 'triangle'], ['triangle', 'circle', 'square'], ['square', 'triangle', 'star'], ['star', 'circle', 'square'], ['heart', 'triangle', 'circle']];
const findShape = (n: number): FunStep => {
  const ids = FIND[n % FIND.length];
  return { kind: 'one', say: [`Find the ${SHAPES[ids[0]].name}.`], done: SHAPES[ids[0]].fact, options: ids.map(shapeCard) };
};
const RIDDLES: { say: string; ids: ShapeId[] }[] = [
  { say: 'I have three sides and three corners. What shape am I?', ids: ['triangle', 'square', 'circle', 'star'] },
  { say: 'I am round, and I have no corners. What shape am I?', ids: ['circle', 'square', 'triangle', 'diamond'] },
  { say: 'I have four sides, and they are all the same. What shape am I?', ids: ['square', 'triangle', 'rectangle', 'circle'] },
  { say: 'I have two long sides and two short sides. What shape am I?', ids: ['rectangle', 'triangle', 'circle', 'square'] },
  { say: 'I have five sides. What shape am I?', ids: ['pentagon', 'square', 'hexagon', 'triangle'] },
  { say: 'I have six sides, like the rooms in a beehive. What shape am I?', ids: ['hexagon', 'pentagon', 'square', 'circle'] },
];
const riddle = (n: number, count: number): FunStep => {
  const { say, ids } = RIDDLES[n % RIDDLES.length];
  return { kind: 'one', say: [say], done: SHAPES[ids[0]].fact, options: ids.slice(0, count).map(shapeCard) };
};
const THINGS: { shape: ShapeId; right: Card; not: Card[] }[] = [
  { shape: 'circle', right: { picture: pic('soccer_ball.webp'), label: 'Football' }, not: [{ picture: pic('automobile.webp'), label: 'Car' }, { picture: pic('kite.webp'), label: 'Kite' }] },
  { shape: 'rectangle', right: { picture: 'story/door.webp', label: 'Door' }, not: [{ picture: 'farm/orange.svg', label: 'Orange' }, { picture: pic('balloon.webp'), label: 'Balloon' }] },
  { shape: 'star', right: { picture: 'story/star.webp', label: 'Star' }, not: [{ picture: 'story/full_moon.webp', label: 'Moon' }, { picture: 'market/puff-puff.webp', label: 'Puff-puff' }] },
];
const looksLike = (n: number): FunStep => {
  const t = THINGS[n % THINGS.length];
  return { kind: 'one', say: [`Which one looks like a ${SHAPES[t.shape].name}?`], done: SHAPES[t.shape].fact, options: [t.right, ...t.not] };
};
export const NEXT = 'Look at the pattern. What comes next?';
export const NEXT_DONE = 'You found the pattern!';
const PATTERNS = ['AB', 'AAB', 'ABB', 'ABC', 'AABB', 'ABAC'];
const FLAG_COLORS = ['red', 'yellow', 'green', 'blue', 'purple', 'orange'];
const flag = (color: string) => pic(`flag-${color}.svg`);
const pattern = (n: number, unit: string, shown: number, count: number, shapes: boolean): FunStep => {
  const all = shapes ? from(['circle', 'triangle', 'square', 'star', 'heart', 'diamond'] as ShapeId[], n, 4).map(shapePic) : from(FLAG_COLORS, n, 4).map(flag);
  const at = (i: number) => all['ABC'.indexOf(unit[i % unit.length])];
  const right = at(shown);
  const used = [...new Set([...unit].map((c) => all['ABC'.indexOf(c)]))];
  const wrong = [...used, ...all].filter((p, i, list) => p !== right && list.indexOf(p) === i);
  return quiz(NEXT, NEXT_DONE, [right, ...wrong.slice(0, count - 1)].map((picture) => ({ label: '', picture })), { row: Array.from({ length: shown }, (_, i) => at(i)) });
};
const countShapes = (n: number, level: 1 | 2): FunStep => {
  const all = COUNTS.filter((c) => c.level <= level);
  const { model, shape } = all[(n + (level === 2 ? 2 : 0)) % all.length];
  const found = MODELS[model].parts.filter((p) => p.shape === shape).length;
  return { kind: 'quiz', say: [`How many ${SHAPES[shape].many} can you see?`], done: [shapesDone(found, shape)], show: { model }, options: numbers(found, level + 2, 1) };
};
const COUNTS: { model: ModelId; shape: ShapeId; level: 1 | 2 }[] = [
  { model: 'danfo', shape: 'circle', level: 1 }, { model: 'boat', shape: 'triangle', level: 1 }, { model: 'danfo', shape: 'square', level: 1 },
  { model: 'castle', shape: 'triangle', level: 2 }, { model: 'train', shape: 'circle', level: 2 }, { model: 'robot', shape: 'square', level: 2 }, { model: 'castle', shape: 'rectangle', level: 2 },
];
const shapesDone = (n: number, shape: ShapeId) => `Yes, there ${n === 1 ? 'is' : 'are'} ${word(n)} ${n === 1 ? SHAPES[shape].name : SHAPES[shape].many}.`;
export const FIT = 'Put every shape in its place.';
export const fitDone = (id: ModelId) => `You made a ${MODELS[id].name}!`;

/* ---- rhythm ---- */
export const INSTRUMENTS: Record<InstrumentId, { name: string; fact: string; picture: string }> = {
  drum: { name: 'talking drum', fact: 'This is a talking drum. It can go high and low, like a voice.', picture: pic('drum.svg') },
  shekere: { name: 'shekere', fact: 'This is a shekere. The beads shake on a dry gourd.', picture: pic('shekere.svg') },
  gong: { name: 'gong', fact: 'This is a gong. We hit the metal with a stick.', picture: pic('gong.svg') },
  flute: { name: 'flute', fact: 'This is a flute. We blow air into it.', picture: pic('flute.svg') },
  pot: { name: 'pot drum', fact: 'This is a pot drum. It is a clay pot, and we tap it with our hands.', picture: pic('pot.svg') },
};
const ALL_PLAY = Object.keys(INSTRUMENTS) as InstrumentId[];
export const instrumentSay = (id: InstrumentId) => `${capital(INSTRUMENTS[id].name)}.`;
export const BAND = 'Welcome to the band! Tap every instrument and hear it play.';
export const BAND_DONE = 'Now you know the whole band!';
export const COPY = 'Listen to the beat. Then play it back.';
export const COPY_DONE = 'You played it back perfectly!';
export const LISTEN_AGAIN = 'Not quite. Listen again.';
export const PULSE = 'Feel the beat. Tap every time the ring closes.';
export const PULSE_DONE = 'You kept the beat! Now move your feet too.';
export const WHO_PLAYS = 'Listen. Which one is playing?';
const hits = (on: InstrumentId, at: number[], more: Partial<Hit> = {}): Hit[] => at.map((t) => ({ on, at: t, ...more }));
const whoPlays = (n: number, count: number): FunStep => {
  const some = from(ALL_PLAY, n * 2, count);
  return quiz(WHO_PLAYS, INSTRUMENTS[some[0]].fact, some.map((id) => ({ label: capital(INSTRUMENTS[id].name), picture: INSTRUMENTS[id].picture })), { sound: hits(some[0], [0, 1, 1.5, 2]), beat: 420 });
};
const FAST_SLOW = [{ label: 'Fast', picture: 'farm/rabbit.webp' }, { label: 'Slow', picture: 'safari/tortoise.webp' }];
const HIGH_LOW = [{ label: 'Going up', picture: pic('arrow-up.svg') }, { label: 'Going down', picture: pic('arrow-down.svg') }];
const LOUD_SOFT = [{ label: 'Loud', picture: 'farm/rooster.webp' }, { label: 'Soft', picture: 'safari/butterfly.webp' }];
const how = (n: number): FunStep => {
  const flipped = Math.floor(n / 3) % 2 === 1;
  const order = <T,>(list: T[]) => (flipped ? [...list].reverse() : list);
  if (n % 3 === 0) return quiz('Listen. Is it fast or slow?', flipped ? 'That was slow, like a tortoise.' : 'That was fast, like a rabbit.', order(FAST_SLOW), { sound: hits('drum', flipped ? [0, 1, 2, 3] : [0, 1, 2, 3, 4, 5, 6, 7]), beat: flipped ? 900 : 230 });
  if (n % 3 === 1) return quiz('Listen. Is it loud or soft?', flipped ? 'That was soft. We had to listen closely.' : 'That was loud!', order(LOUD_SOFT), { sound: hits('pot', [0, 1, 2, 3], { loud: flipped ? 0.16 : 1.3 }), beat: 450 });
  return quiz('Listen. Is the sound going up or going down?', flipped ? 'It went down, from high to low.' : 'It went up, from low to high.', order(HIGH_LOW), { sound: [0, 1, 2, 3].map((at) => ({ on: 'flute', at, high: flipped ? 1.9 - at * 0.35 : 0.85 + at * 0.35 })), beat: 480 });
};
const RHYTHMS = [[0, 1, 2, 3], [0, 0.5, 1, 2, 3], [0, 1, 1.5, 2, 3], [0, 1, 2, 2.5, 3], [0, 0.5, 1, 2, 2.5, 3]];
const twins = (n: number): FunStep => {
  const same = n % 2 === 0;
  const first = RHYTHMS[n % RHYTHMS.length], second = same ? first : RHYTHMS[(n + 2) % RHYTHMS.length];
  const options = [{ label: 'The same', picture: pic('same.svg') }, { label: 'Different', picture: pic('different.svg') }];
  return quiz('Listen to the drum, and then to the gong. Did they play the same beat?', same ? 'Yes, they played the same beat.' : 'No, the two beats were different.', same ? options : options.reverse(), { sound: [...hits('drum', first), ...hits('gong', second.map((t) => t + 5))], beat: 430 });
};
/** A new beat never uses only one pad, and grows by one hit each round. */
function copy(pads: InstrumentId[], first: number, last: number): FunStep {
  const whole = Array.from({ length: last }, () => Math.floor(Math.random() * pads.length));
  if (new Set(whole.slice(0, first)).size === 1) whole[first - 1] = (whole[0] + 1) % pads.length;
  return { kind: 'copy', pads, rounds: Array.from({ length: last - first + 1 }, (_, i) => whole.slice(0, first + i)) };
}
const pulse = (n: number, beat: number, beats: number): FunStep => ({ kind: 'pulse', on: ALL_PLAY[[0, 4, 2, 1][n % 4]], beat, beats });
const band = (n: number, count: number): FunStep => ({ kind: 'band', players: from(ALL_PLAY, n, count) });

/* ---- hopscotch ---- */
const up = (a: number, b: number, by = 1) => Array.from({ length: Math.floor((b - a) / by) + 1 }, (_, i) => a + i * by);
export const hopSay = (n: number) => `${capital(word(n))}.`;
const hop = (say: string, done: string, at: number, last: number, path: number[]): FunStep => ({ kind: 'hop', say, done, from: at, last, path, answer: false });
const hopTo = (last: number): FunStep => hop(`Hop from one to ${word(last)}.`, `You hopped all the way to ${word(last)}!`, 0, last, up(1, last));
const hopFrom = (a: number): FunStep => hop(`Start from ${word(a)}, and hop to ten.`, 'You can count from any number!', a, 10, up(a + 1, 10));
const hopBack = (a: number): FunStep => hop(`Now hop backwards from ${word(a)} to one.`, 'You can count backwards too!', a, Math.max(a, 6), up(1, a - 1).reverse());
const hopTwos = (odd: boolean): FunStep => (odd
  ? hop('Start on one, and jump over one square every time.', 'One, three, five, seven, nine. Those are odd numbers.', 1, 10, up(3, 9, 2))
  : hop('Hop in twos. Start on two.', 'Two, four, six, eight, ten. Those are even numbers.', 0, 10, up(2, 10, 2)));
const land = (a: number, by: number): FunStep => ({
  kind: 'hop', from: a, last: a > 6 || a + by > 6 ? 10 : 6, path: [a + by], answer: true,
  say: `You are on ${word(a)}. Hop ${word(Math.abs(by))} ${by > 0 ? 'forward' : 'back'}. Where will you land?`,
  done: `${capital(word(a))} ${by > 0 ? 'and' : 'take away'} ${word(Math.abs(by))} ${by > 0 ? 'makes' : 'leaves'} ${word(a + by)}.`,
});
const LANDS: [number, number][][] = [[[2, 1], [4, 1], [1, 1], [3, 1], [5, 1]], [[2, 2], [5, 2], [4, 3], [3, 2], [6, 2], [7, 3]], [[9, -2], [6, 4], [8, -3], [5, 5], [10, -4], [3, 6], [7, -5]]];
const landing = (level: Level, n: number) => land(...LANDS[level][n % LANDS[level].length]);
const after = (n: number, count: number): FunStep => ({ kind: 'quiz', say: [`What number comes after ${word(n)}?`], done: [`${capital(word(n + 1))} comes after ${word(n)}.`], show: { text: `${n}  ?` }, options: numbers(n + 1, count, 1) });
const before = (n: number, count: number): FunStep => ({ kind: 'quiz', say: [`What number comes before ${word(n)}?`], done: [`${capital(word(n - 1))} comes before ${word(n)}.`], show: { text: `?  ${n}` }, options: numbers(n - 1, count, 0) });

/* ---- seeds and stones ---- */
export const SOW = 'Pick up the seeds. Then drop one in every hole along the way.';
export const SOW_GUESS = 'If you drop one seed in every hole, where will the last seed land? Tap that hole.';
export const SOWN = 'One seed in every hole. Well played!';
export const SOWN_GUESS = 'You thought ahead, and you were right!';
export const NEXT_HOLE = 'Go to the next hole. Do not jump over any.';
export const COUNT_ON = 'Not there. Count one hole for every seed.';
const sow = (level: Level, n: number, guess = false): FunStep => {
  const holes = level === 0 ? [0, 1, 0, 2, 1, 0] : [2, 1, 3, 0, 2, 1, 4, 2];
  const at = level === 0 ? n % 3 : n % 8;
  const list = [...holes];
  list[at] = level === 0 ? 3 : level === 1 ? 4 : 3 + (n % 4);
  return { kind: 'sow', holes: list, from: at, guess };
};
const MOST = 'Which hole has the most seeds?', FEWEST = 'Which hole has the fewest seeds?';
const SEED_SETS = [[[5, 2], [4, 1], [6, 3], [3, 1]], [[6, 4, 2], [7, 5, 3], [5, 4, 2], [8, 6, 5]], [[9, 8, 6, 4], [8, 7, 6, 5], [10, 8, 7, 5], [9, 7, 6, 5]]];
const compare = (level: Level, n: number, most: boolean): FunStep => {
  const set = SEED_SETS[level][n % 4];
  const right = most ? set[0] : set.at(-1)!;
  return quiz(most ? MOST : FEWEST, `Yes. ${capital(word(right))} is the ${most ? 'most' : 'fewest'}.`, [right, ...set.filter((s) => s !== right)].map((seeds) => ({ label: '', seeds })));
};
const toMake = (have: number, total: 5 | 10, count: number): FunStep => ({
  kind: 'quiz', say: [`Here ${have === 1 ? 'is one seed' : `are ${word(have)} seeds`}. How many more make ${word(total)}?`], done: [`${capital(word(have))} and ${word(total - have)} make ${word(total)}.`],
  show: { seeds: have }, options: numbers(total - have, count, 1),
});
export const THREE = 'Put three stones in a row before I do. You go first!';
export const THREE_WON = 'Three in a row! You win.';
export const THREE_LOST = 'I got three in a row. Good game! Let us play again.';
export const THREE_DRAW = 'Nobody won. That was a clever game!';
export const MY_TURN = 'My turn.';

/* ---- football ---- */
export const GOAL = 'Goal!';
export const KEEPER = 'The keeper caught it. Aim again.';
const SIDES = ['left', 'right'];
const CORNERS = ['top left', 'top right', 'bottom left', 'bottom right'];
const AIM_COLORS: { label: string; color: string }[] = [{ label: 'red', color: '#e2483c' }, { label: 'yellow', color: '#ffd84d' }, { label: 'blue', color: '#2f8fe0' }, { label: 'green', color: '#2fae57' }];
const at = (n: number, count: number, make: (i: number) => Kick): FunStep => ({ kind: 'kick', kicks: Array.from({ length: count }, (_, i) => make(n + i)) });
const kickSides = (n: number): FunStep => at(n, 3, (i) => ({ say: `Kick the ball to the ${SIDES[i % 2]}.`, targets: SIDES.map(() => ({ label: '' })), right: i % 2 }));
const kickCorners = (n: number): FunStep => at(n, 4, (i) => ({ say: `Kick the ball to the ${CORNERS[(i * 3) % 4]}.`, targets: CORNERS.map(() => ({ label: '' })), right: (i * 3) % 4 }));
const kickColors = (n: number): FunStep => {
  const targets = shuffle(AIM_COLORS);
  return at(n, 3, (i) => { const c = AIM_COLORS[i % 4]; return { say: `Kick the ball at the ${c.label} target.`, targets: targets.map(({ color }) => ({ label: '', color })), right: targets.indexOf(c) }; });
};
const kickNumbers = (n: number, top: number): FunStep => at(n, 3, (i) => {
  const right = top === 10 ? 1 + ((i * 3) % 10) : 11 + ((i * 3) % 10);
  const all = shuffle([right, ...shuffle(up(top - 9, top).filter((x) => x !== right)).slice(0, 3)]);
  return { say: `Kick the ball at number ${word(right)}.`, targets: all.map((x) => ({ label: String(x) })), right: all.indexOf(right) };
});
const SUMS: [number, number][] = [[2, 3], [4, 4], [5, 2], [6, 3], [3, 3], [7, 3], [5, 5], [8, 1], [4, 2], [6, 6]];
const kickSums = (n: number): FunStep => at(n, 3, (i) => {
  const [a, b] = SUMS[i % SUMS.length], right = a + b;
  const all = shuffle([right, ...shuffle([right - 2, right - 1, right + 1, right + 2]).slice(0, 3)]);
  return { say: `What is ${word(a)} plus ${word(b)}? Kick the ball at the answer.`, targets: all.map((x) => ({ label: String(x) })), right: all.indexOf(right) };
});
export const POWER = 'Watch the ball move. Tap when it is in the green part!';
export const TOO_SOON = 'Oh, that missed. Wait for the green.';
export const POWER_DONE = 'You waited for the right moment. Great goals!';
const TEAMS: Omit<Answer, 'right'>[] = [{ label: 'Green team', picture: pic('shirt-green.svg') }, { label: 'Red team', picture: pic('shirt-red.svg') }];
const SCORES: [number, number][] = [[3, 1], [1, 2], [4, 2], [0, 3], [5, 3], [2, 4]];
const winning = (n: number): FunStep => {
  const [a, b] = SCORES[n % 6];
  return quiz(`Green team ${word(a)}, red team ${word(b)}. Which team is winning?`, `${a > b ? 'Green' : 'Red'} team is winning, because ${word(Math.max(a, b))} is more than ${word(Math.min(a, b))}.`, a > b ? TEAMS : [...TEAMS].reverse(), { score: [a, b] });
};
const howManyMore = (n: number, count: number): FunStep => {
  const [a, b] = SCORES[n % 6], low = Math.min(a, b), gap = Math.abs(a - b), side = a < b ? 'Green' : 'Red';
  return { kind: 'quiz', say: [`${side} team has ${word(low)}. How many more goals to catch up?`], done: [`${word(low) === 'zero' ? 'Zero' : capital(word(low))} and ${word(gap)} make ${word(low + gap)}. Then the teams are equal.`], show: { score: [a, b] }, options: numbers(gap, count, 1) };
};
const FAIR: { say: string; done: string; good: Card; bad: Card }[] = [
  { say: 'Your friend falls down in the game. What do you do?', done: 'Yes. We stop and help. People matter more than goals.', good: { picture: '🤝🏾', label: 'Help them up' }, bad: { picture: '😂', label: 'Laugh' } },
  { say: 'Your team lost the game. What do you say?', done: 'Yes. Everybody loses sometimes. We can try again.', good: { picture: '👍🏾', label: 'Good game!' }, bad: { picture: '😡', label: 'It is not fair!' } },
  { say: 'Everybody wants to kick the ball. What do you do?', done: 'Yes. When we take turns, everybody plays.', good: { picture: '🔁', label: 'Take turns' }, bad: { picture: '✊🏾', label: 'Push them' } },
  { say: 'The other team scores a goal. What do you do?', done: 'Yes. A good player claps for everybody.', good: { picture: '👏🏾', label: 'Clap for them' }, bad: { picture: '👎🏾', label: 'Shout at them' } },
  { say: 'You are hot and thirsty after the game. What do you drink?', done: 'Yes. Water is best for your body when you play.', good: { picture: 'farm/water.webp', label: 'Water' }, bad: { picture: pic('soda.svg'), label: 'Sweet drink' } },
];
const fair = (n: number): FunStep => { const f = FAIR[n % FAIR.length]; return quiz(f.say, f.done, [f.good, f.bad]); };

/* ---- stop and go ---- */
export const DANCE = 'Tap to dance when the music plays. When it stops, stop!';
export const DANCE_TURNED = 'Now the other way! Dance when it is quiet. Stop when the music plays.';
export const DANCE_DONE = 'You danced, and you stopped in time. That takes a strong mind!';
export const FROZEN = 'Oops! The music stopped. Stand still.';
export const FROZEN_TURNED = 'Oops! The music is playing. Stand still.';
export const DRIVE = 'Hold the button to drive the bus. Green means go. Red means stop!';
export const RED_STOP = 'Red means stop. Let the children cross.';
export const DRIVE_DONE = 'You drove safely, and everybody is happy!';
export const YELLOW = 'Yellow means get ready to stop.';
export const ACTS: Record<Act, { label: string; emoji: string }> = {
  nose: { label: 'touch your nose', emoji: '👃🏾' }, ear: { label: 'touch your ear', emoji: '👂🏾' }, eyes: { label: 'close your eyes', emoji: '😌' },
  wave: { label: 'wave your hand', emoji: '👋🏾' }, foot: { label: 'stamp your foot', emoji: '🦶🏾' }, clap: { label: 'clap your hands', emoji: '👏🏾' },
};
const ALL_ACTS = Object.keys(ACTS) as Act[];
export const orderSay = (act: Act, says: boolean) => (says ? `Aunty Ada says, ${ACTS[act].label}.` : `${capital(ACTS[act].label)}.`);
export const SAYS_EASY = 'Listen to me. Do it, and tap the picture.';
export const SAYS = 'Only do it when I say, Aunty Ada says. If I do not say it, tap Wait.';
export const NOT_SAID = 'Ha ha! I did not say, Aunty Ada says!';
export const I_SAID = 'I did say it. Listen again.';
export const SAYS_DONE = 'You are a very good listener!';
const says = (n: number, count: number, tricks: number, choices: number): FunStep => {
  const acts = from(ALL_ACTS, n, choices);
  const wait = shuffle(up(1, count - 1)).slice(0, tricks);
  let last: Act | undefined;
  const orders = Array.from({ length: count }, (_, i) => {
    last = shuffle(acts.filter((a) => a !== last))[0];
    return { act: last, says: !wait.includes(i) };
  });
  return { kind: 'says', acts, orders };
};
export const FLIP = 'Do the opposite! When you see the sun, tap the moon. When you see the moon, tap the sun.';
export const FLIP_DONE = 'That was tricky, and you did it!';
export const OPPOSITE = 'The opposite one!';
const flip = (count: number): FunStep => {
  const shown = Array.from({ length: count }, () => (Math.random() < 0.5 ? 'sun' as const : 'moon' as const));
  if (new Set(shown).size === 1) shown[1] = shown[0] === 'sun' ? 'moon' : 'sun';
  return { kind: 'flip', shown };
};

/* ---- one visit to a game ---- */
type Build = (v: number) => FunStep[];
const BUILD: Record<Exclude<FunId, ArtId>, [Build, Build, Build]> = {
  jigsaw: [
    (v) => [jigsaw(v * 2, v ? 2 : 2, v ? 2 : 1, true), half(v, 2), jigsaw(v * 2 + 1, 2, 2, true), half(v + 3, 3)],
    (v) => [jigsaw(v * 2, 2, 2, true), turn(v * 2 + 5, 2, 2), half(v + 1, 3), jigsaw(v * 2 + 1, 3, 2, true)],
    (v) => [jigsaw(v * 2, 3, 2, false), turn(v * 2 + 5, 3, 2), half(v + 2, 4), jigsaw(v * 2 + 1, v % 3 === 2 ? 4 : 3, 3, true)],
  ],
  memory: [
    (v) => [pairs(v, 3), { kind: 'cups', swaps: 2, speed: 800, rounds: 2 }, lights(2, 3), pairs(v + 1, 4)],
    (v) => [pairs(v, 4), lights(2, 4), { kind: 'cups', swaps: 4, speed: 600, rounds: 2 }, pairs(v + 1, 6)],
    (v) => [lights(3, 5), { kind: 'cups', swaps: 6, speed: 450, rounds: 2 }, lights(2, 3, true), pairs(v, 6)],
  ],
  shapes: [
    (v) => [findShape(v), fit(0, v), pattern(v, 'AB', 5, 2, false), fit(0, v + 1), looksLike(v)],
    (v) => [fit(1, v), riddle(v % 4, 3), pattern(v, PATTERNS[1 + (v % 3)], 7 - (v % 3 === 2 ? 0 : 1), 3, v % 2 === 1), countShapes(v, 1), fit(1, v + 2)],
    (v) => [pattern(v, PATTERNS[3 + (v % 3)], 7, 3, v % 2 === 0), fit(2, v), riddle(v + 2, 4), countShapes(v, 2), fit(2, v + 2)],
  ],
  rhythm: [
    (v) => [band(v, 3), whoPlays(v, 2), pulse(v, 900, 6), copy(['drum', 'shekere'], 2, 3), how(v * 2)],
    (v) => [v ? how(v) : band(0, 5), copy(from(ALL_PLAY, v, 3), 2, 4), whoPlays(v, 3), pulse(v + 1, 760, 8), how(v + 4)],
    (v) => [copy(from(ALL_PLAY, v, 4), 3, 5), twins(v), pulse(v + 2, 620, 10), how(v + 2), twins(v + 3)],
  ],
  hop: [
    (v) => [hopTo(5 + (v % 2)), after(1 + (v % 5), 2), landing(0, v), hopTo(10)],
    (v) => [hopTo(10), landing(1, v), hopBack(5 + (v % 2)), after(5 + (v % 5), 3), hopFrom(3 + (v % 4))],
    (v) => [hopTwos(v % 2 === 1), landing(2, v), hopBack(10), before(5 + (v % 6), 4), landing(2, v + 3)],
  ],
  seeds: [
    (v) => [compare(0, v, true), sow(0, v), { kind: 'three', clever: 0 }, compare(0, v + 1, false)],
    (v) => [sow(1, v), compare(1, v, v % 2 === 1), toMake(1 + (v % 4), 5, 3), { kind: 'three', clever: 1 }],
    (v) => [sow(2, v, true), toMake(4 + (v % 5), 10, 4), compare(2, v, v % 2 === 0), sow(2, v + 3, true), { kind: 'three', clever: 2 }],
  ],
  goal: [
    (v) => [kickSides(v), winning(v), { kind: 'power', goals: 2, speed: 2600, wide: 34 }, kickColors(v), fair(v)],
    (v) => [kickCorners(v), howManyMore(v, 3), kickNumbers(v, 10), fair(v + 1), { kind: 'power', goals: 3, speed: 2000, wide: 26 }],
    (v) => [kickSums(v), { kind: 'power', goals: 3, speed: 1500, wide: 20 }, howManyMore(v + 1, 4), kickNumbers(v, 20), fair(v + 2)],
  ],
  stop: [
    (v) => [{ kind: 'dance', steps: 10, turned: false }, says(v, 4, 0, 3), { kind: 'drive', yellow: false }],
    (v) => [{ kind: 'drive', yellow: true }, says(v, 6, 2, 4), flip(5), { kind: 'dance', steps: 14, turned: false }],
    (v) => [flip(8), says(v, 8, 3, 5), { kind: 'drive', yellow: true }, { kind: 'dance', steps: 14, turned: v % 2 === 1 }],
  ],
};
const isArt = (id: FunId): id is ArtId => id in BUILD_ART;
export function buildFun(game: FunId, level: Level, visit: number): FunStep[] {
  if (!isArt(game)) return BUILD[game][level](visit);
  return BUILD_ART[game][level](visit).map((s) => ('kind' in s ? s : quiz(s.say, s.done, s.colors.map((paint) => ({ label: capital(paint), paint })), { row: [s.picture] })));
}

/* ---- words ---- */
export const FINISHED = 'I have finished';
export const WELCOME = 'Welcome to Fun Park! Play a game, and something new will come to your own park.';
export const MORE = 'Your park is growing! Tap the things in it.';
export const FULL_PARK = 'Your park is full! Every ride is here.';
export const JIGSAW_SAY = 'Put the picture back together.';
export const TURN_SAY = 'The pieces are the wrong way round. Tap them to turn them.';

export const TAKE_HOME_FUN: Record<FunId, [string, string, string]> = {
  jigsaw: ['Ask someone to cut an old picture in two. Put it back together.', 'Draw a picture, cut it into four pieces, and make it whole again.', 'Make a puzzle with eight pieces for a friend.'],
  memory: ['Hide a toy under one of three cups, and move them around.', 'Look at five things, close your eyes, and say them all.', 'Say three numbers to someone. Can they say them backwards?'],
  shapes: ['Find three round things at home.', 'Find a triangle, a square and a circle on your street.', 'Draw a house using only shapes.'],
  rhythm: ['Clap a beat for someone, and ask them to copy you.', 'Make a shaker with a bottle and some rice.', 'Clap the beat of your favourite song.'],
  hop: ['Jump five times, and count every jump.', 'Draw a hopscotch on the ground, and hop to ten.', 'Climb some stairs and count in twos.'],
  seeds: ['Put five stones in one cup and two in another. Which has more?', 'Share ten seeds between two people.', 'Play three in a row with someone, using stones.'],
  goal: ['Roll a ball to someone, and catch it when it comes back.', 'Kick a ball between two shoes. How many goals can you score?', 'Play a game outside, and shake hands at the end.'],
  colour: ['Find something red, something yellow and something green.', 'Colour a picture, and stay inside the lines.', 'Make your own colour by number for someone.'],
  draw: ['Draw a picture for someone you love.', 'Draw the street where you live.', 'Draw a story in three pictures.'],
  trace: ['Draw a line in the sand with your finger.', 'Trace around your hand on paper.', 'Draw a picture without lifting your pencil.'],
  mix: ['Look for five colours in your room.', 'Hold up something light blue, and something dark blue.', 'If you have paint, mix two colours. What do you get?'],
  stop: ['Play music at home, and stop when it stops.', 'Look for a traffic light, and say what each colour means.', 'Play Aunty Ada says with your family. You are Aunty Ada!'],
};

/** Every sentence a step can say. */
export function linesOf(s: FunStep): string[] {
  switch (s.kind) {
    case 'quiz': return [...s.say, ...s.done];
    case 'jigsaw': return [JIGSAW_SAY, PHOTOS[s.photo].fact];
    case 'turn': return [TURN_SAY, PHOTOS[s.photo].fact];
    case 'lights': return [s.back ? LIGHTS_BACK : LIGHTS, YOUR_TURN, WATCH_AGAIN, LIGHTS_DONE];
    case 'cups': return [CUPS, WHERE_BALL, NOT_HERE, CUPS_DONE];
    case 'fit': return [FIT, fitDone(s.model)];
    case 'band': return [BAND, BAND_DONE, ...s.players.map((id) => INSTRUMENTS[id].fact)];
    case 'copy': return [COPY, YOUR_TURN, LISTEN_AGAIN, COPY_DONE];
    case 'pulse': return [PULSE, PULSE_DONE];
    case 'hop': return [s.say, s.done, ...(s.answer ? [] : s.path.map(hopSay))];
    case 'sow': return s.guess ? [SOW_GUESS, SOWN_GUESS, COUNT_ON] : [SOW, SOWN, NEXT_HOLE];
    case 'three': return [THREE, THREE_WON, THREE_LOST, THREE_DRAW, MY_TURN];
    case 'kick': return [GOAL, KEEPER, ...s.kicks.map((k) => k.say)];
    case 'power': return [POWER, TOO_SOON, POWER_DONE, GOAL];
    case 'dance': return s.turned ? [DANCE_TURNED, FROZEN_TURNED, DANCE_DONE] : [DANCE, FROZEN, DANCE_DONE];
    case 'drive': return [DRIVE, RED_STOP, DRIVE_DONE, ...(s.yellow ? [YELLOW] : [])];
    case 'says': return [SAYS, SAYS_EASY, NOT_SAID, I_SAID, SAYS_DONE, ...s.orders.map((o) => orderSay(o.act, o.says))];
    case 'flip': return [FLIP, OPPOSITE, FLIP_DONE];
    case 'one': case 'link': case 'order': case 'pairs': return sharedLines(s);
    default: return artLines(s);
  }
}

export function allLines(): string[] {
  const lines = new Set<string>([WELCOME, MORE, FULL_PARK, ...Object.values(TAKE_HOME_FUN).flat(), ...ALL_ACTS.flatMap((act) => [orderSay(act, true), orderSay(act, false)])]);
  for (let visit = 0; visit < 120; visit++) {
    for (const level of [0, 1, 2] as Level[]) {
      for (const { id } of ALL_GAMES) for (const step of buildFun(id, level, visit)) linesOf(step).forEach((line) => lines.add(line));
    }
  }
  return [...lines];
}
