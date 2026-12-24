// The Art Corner of Fun Park: colouring pages, pictures to trace, paints and drawing ideas.
import { capital, mixedUp, shuffle } from '../market/goods.ts';
import type { Level } from '../school/content.ts';

export type PaintId = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple' | 'pink' | 'brown' | 'white' | 'black' | 'light blue' | 'grey' | 'light yellow' | 'dark red' | 'dark blue' | 'dark green';
export const PAINTS: Record<PaintId, string> = {
  red: '#e2362c', orange: '#f6892b', yellow: '#ffd21f', green: '#2fa84f', blue: '#2f7fe0', purple: '#8b4fc4', pink: '#f78fb8', brown: '#8d5a34', white: '#ffffff', black: '#2b2b33',
  'light blue': '#9ed3f7', grey: '#9aa1ab', 'light yellow': '#fff0a6', 'dark red': '#8e1f1c', 'dark blue': '#1c3f80', 'dark green': '#6f7a22',
};
/** The paints on the palette of the colouring book and the drawing board. */
export const PALETTE: PaintId[] = ['red', 'orange', 'yellow', 'green', 'light blue', 'blue', 'purple', 'pink', 'brown', 'black'];

/* ---- colouring book ---- */
/** A place to colour: its outline, the paint it has in colour by number, and where its number stands. */
export interface Area { d: string; paint: PaintId; at: [number, number] }
const box = (x: number, y: number, w: number, h: number, r = 0) => `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${2 * r - w}q${-r} 0 ${-r} ${-r}v${2 * r - h}q0 ${-r} ${r} ${-r}z`;
const oval = (x: number, y: number, rx: number, ry = rx) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
const area = (d: string, paint: PaintId, x: number, y: number): Area => ({ d, paint, at: [x, y] });
const SUN = 'M12 12m-8 0a8 8 0 1 0 16 0a8 8 0 1 0 -16 0z';

/** Every page is 120 wide and 90 high. Areas are drawn in order, so later ones lie on top. */
export type PageId = 'danfo' | 'fish' | 'kite' | 'house' | 'butterfly' | 'drum' | 'icecream' | 'flower' | 'tortoise' | 'boat' | 'cloth' | 'parrot';
export const PAGES: Record<PageId, { name: string; easy: boolean; areas: Area[]; lines: string }> = {
  danfo: {
    name: 'danfo', easy: false,
    areas: [
      area('M0 0H120V66H0z', 'light blue', 100, 10), area('M0 66H120V90H0z', 'brown', 60, 84), area(SUN, 'orange', 12, 12),
      area('M10 30q0-8 8-8h74q7 0 10 7l7 15q3 3 3 8v14q0 4-4 4H14q-4 0-4-4z', 'yellow', 34, 47), area(box(18, 28, 18, 13, 2), 'blue', 27, 34.5), area(box(41, 28, 18, 13, 2), 'blue', 50, 34.5), area('M84 28h7q4 0 6 4l4 9h-17z', 'blue', 90, 36),
      area(box(64, 28, 15, 38, 2), 'green', 71.5, 47), area(oval(29, 70, 10), 'black', 29, 70), area(oval(90, 70, 10), 'black', 90, 70),
    ],
    lines: 'M10 53H64M79 53H112M10 58H64M79 58H112M75 47v4M105 60h6',
  },
  fish: {
    name: 'fish', easy: true,
    areas: [
      area('M0 0H120V90H0z', 'light blue', 108, 12), area('M88 45L112 26Q104 45 112 64z', 'orange', 103, 45), area('M44 24Q58 6 74 24z', 'orange', 59, 18),
      area('M14 46Q36 14 66 22T94 45Q82 66 60 70T14 46z', 'yellow', 72, 38), area('M36 24.500Q52 46 36 66Q22 58 14 46Q22 33 36 24.500z', 'red', 34, 54), area(oval(29, 40, 5), 'white', 29, 40), area('M56 47q14-3 16 9q-12 3-16-9z', 'orange', 65, 52),
    ],
    lines: 'M29 39.500a1.500 1.500 0 1 0 .1 0M14 46q6 2 9 6M105 14a3 3 0 1 0 .1 0M112 6a2 2 0 1 0 .1 0M10 90q-4-10 2-16t0-14M104 90q4-8-1-14t3-8',
  },
  kite: {
    name: 'kite', easy: true,
    areas: [
      area('M0 0H120V80H0z', 'light blue', 104, 40), area('M0 72Q30 62 60 72T120 70V90H0z', 'green', 60, 82), area(SUN, 'yellow', 12, 12),
      area('M62 8V32H38z', 'red', 55, 24), area('M62 8L86 32H62z', 'yellow', 70, 25), area('M38 32H62V62z', 'blue', 54, 41), area('M62 32H86L62 62z', 'purple', 70, 41),
      area('M58 66l-8-4v9zM58 66l8-4v9z', 'pink', 64, 66.500),
    ],
    lines: 'M62 62q-6 8 0 14t10 8M92 14q4-6 10-2q6-2 7 4q-1 5-7 4h-7q-5-1-3-6z',
  },
  house: {
    name: 'house', easy: true,
    areas: [
      area('M0 0H120V68H0z', 'light blue', 34, 10), area('M0 68H120V90H0z', 'green', 14, 82), area(SUN, 'yellow', 12, 12), area(box(30, 38, 58, 42), 'orange', 40, 72),
      area('M22 40L59 14L96 40z', 'red', 59, 30), area('M50 80V54h18v26z', 'brown', 59, 68), area(box(34, 46, 12, 12, 1), 'blue', 40, 52), area(box(72, 46, 12, 12, 1), 'blue', 78, 52),
      area('M102 82V56h9v26z', 'brown', 106.500, 72), area('M106 34a11 11 0 0 1 9 17a9 9 0 0 1 -17 1a10 10 0 0 1 8-18z', 'green', 106, 47),
    ],
    lines: 'M40 46v12M34 52h12M78 46v12M72 52h12M64 67a.800.800 0 1 0 .1 0M44 80l-6 10M74 80l6 10',
  },
  butterfly: {
    name: 'butterfly', easy: true,
    areas: [
      area('M0 0H120V90H0z', 'light blue', 10, 80), area('M57 42Q42 4 20 12Q6 26 24 42Q40 50 57 46z', 'orange', 42, 40), area('M63 42Q78 4 100 12Q114 26 96 42Q80 50 63 46z', 'orange', 78, 40),
      area('M57 47Q32 46 28 62Q30 82 46 76Q56 66 57 52z', 'purple', 49, 55), area('M63 47Q88 46 92 62Q90 82 74 76Q64 66 63 52z', 'purple', 71, 55),
      area(oval(28, 25, 8), 'yellow', 28, 25), area(oval(92, 25, 8), 'yellow', 92, 25), area(oval(41, 65, 6), 'pink', 41, 65), area(oval(79, 65, 6), 'pink', 79, 65), area(oval(60, 50, 4.5, 22), 'brown', 60, 56),
    ],
    lines: 'M58 29Q52 18 48 18M62 29Q68 18 72 18M56 40h8',
  },
  drum: {
    name: 'talking drum', easy: false,
    areas: [
      area('M0 0H120V72H0z', 'light yellow', 12, 40), area('M0 72H120V90H0z', 'green', 14, 82), area('M34 16Q38 34 52 44Q38 56 34 74H86Q82 56 68 44Q82 34 86 16z', 'orange', 60, 44),
      area(oval(60, 16, 28, 9), 'light yellow', 60, 16), area('M34 70q26 12 52 0v5q-26 13-52 0z', 'brown', 60, 78), area('M95 20l5 3l-14 26q-5 9-11 5q-3-4 4-9z', 'brown', 88, 40), area('M33 17q-1 4 3 8q24 10 48 0q4-4 3-8q-27 15-54 0z', 'red', 60, 26.500),
    ],
    lines: 'M42 31L53 44L44 72M50 32L57 44L52 75M70 32L63 44L68 75M78 31L67 44L76 72',
  },
  icecream: {
    name: 'ice cream', easy: true,
    areas: [
      area('M0 0H120V90H0z', 'light blue', 14, 14), area('M42 46L60 88L78 46z', 'orange', 60, 62), area(oval(60, 34, 21, 18), 'pink', 60, 40), area(oval(60, 17, 14, 12), 'light yellow', 60, 19), area(oval(60, 5.5, 4.6), 'red', 60, 5.5),
      area('M38 42q5 9 10 4q5 7 12 1q7 6 12-1q6 5 10-4q3 9-5 11H43q-8-2-5-11z', 'brown', 60, 49.500),
    ],
    lines: 'M50 64l14 14M54 74l14-14M66 74L52 60M48 26l3 3M66 30l3-3M56 12l3 2M66 18l-3 2',
  },
  flower: {
    name: 'flower', easy: true,
    areas: [
      area('M0 0H120V74H0z', 'light blue', 14, 60), area('M0 74H120V90H0z', 'brown', 14, 83), area('M58 50h4v26h-4zM62 70Q70 54 88 58Q82 74 62 72zM58 70Q50 54 32 58Q38 74 58 72z', 'green', 44, 65),
      area(oval(60, 13, 9, 11), 'red', 60, 9), area(oval(43, 25, 11, 9), 'pink', 40, 25), area(oval(77, 25, 11, 9), 'pink', 81, 25), area(oval(49, 43, 10, 10), 'red', 46, 45), area(oval(71, 43, 10, 10), 'red', 74, 45), area(oval(60, 29, 11), 'yellow', 60, 29),
    ],
    lines: 'M56 28a1 1 0 1 0 .1 0M64 28a1 1 0 1 0 .1 0M55 32q5 5 10 0M70 67q8-5 12-6M50 67q-8-5-12-6',
  },
  tortoise: {
    name: 'tortoise', easy: false,
    areas: [
      area('M0 0H120V66H0z', 'light blue', 12, 12), area('M0 66H120V90H0z', 'light yellow', 60, 84), area(`${oval(100, 46, 11, 10)}M16 60L6 68L22 68z`, 'green', 98, 51), area(box(24, 62, 15, 14, 4), 'green', 31, 70), area(box(68, 62, 15, 14, 4), 'green', 76, 70),
      area('M14 64Q16 18 54 18T94 64z', 'brown', 24, 56), area('M42 24h24l8 16l-8 16H42l-8-16z', 'orange', 54, 40), area('M40 22Q24 30 20 42h14l8-18z', 'yellow', 30, 35), area('M68 22Q84 30 88 42H74l-8-18z', 'yellow', 78, 35),
    ],
    lines: 'M103 43a1.300 1.300 0 1 0 .1 0M100 52q5 2 9-2M14 64H94M42 56l-4 8M66 56l4 8',
  },
  boat: {
    name: 'boat', easy: false,
    areas: [
      area('M0 0H120V56H0z', 'light yellow', 12, 36), area('M0 56H120V90H0z', 'blue', 12, 80), area('M108 14m-8 0a8 8 0 1 0 16 0a8 8 0 1 0 -16 0z', 'orange', 108, 14), area('M56 6h8v48h-8z', 'brown', 60, 12), area('M64 10Q90 26 92 48H64z', 'red', 74, 36), area('M56 18Q36 30 32 48H56z', 'white', 48, 38), area('M18 52H102Q96 74 82 74H38Q24 74 18 52z', 'green', 32, 60), area(oval(50, 63, 5), 'yellow', 50, 63), area(oval(66, 63, 5), 'yellow', 66, 63), area(oval(82, 63, 5), 'yellow', 82, 63),
    ],
    lines: 'M4 74q6-5 12 0t12 0M92 80q6-5 12 0t12 0M40 84q6-5 12 0t12 0M20 26q4-5 8 0q4-5 8 0',
  },
  cloth: {
    name: 'cloth', easy: false,
    areas: [
      ...[[0, 0], [60, 0], [0, 45], [60, 45]].flatMap(([x, y], i): Area[] => [area(box(x, y, 60, 45), i % 3 ? 'purple' : 'blue', x + 7, y + 7), area(oval(x + 30, y + 22.5, 20), i % 3 ? 'yellow' : 'orange', x + 30, y + 7), area(`M${x + 30} ${y + 9}l13.500 13.500l-13.500 13.500l-13.500-13.500z`, i % 3 ? 'red' : 'green', x + 30, y + 22.5)]),
    ],
    lines: '',
  },
  parrot: {
    name: 'grey parrot', easy: false,
    areas: [
      area('M0 0H120V90H0z', 'light blue', 12, 12), area('M66 60L84 88H66L56 66z', 'red', 69, 78), area('M10 68q50-6 100 2v6q-50-8-100-2z', 'brown', 20, 71), area('M46 12Q66 8 70 28Q82 44 72 66Q52 72 44 52Q36 30 46 12z', 'grey', 50, 54), area('M58 32Q76 42 72 66Q58 62 56 48z', 'grey', 65, 50), area('M44 20Q30 20 34 38Q42 36 45 30z', 'black', 39.500, 28), area(oval(52, 22, 6), 'light yellow', 52, 22), area('M92 72Q88 52 106 48Q112 62 96 73z', 'green', 100, 60),
    ],
    lines: 'M53 21.500a1.500 1.500 0 1 0 .1 0M52 68v6M60 68v6M62 42q6 6 7 16M95 70q3-10 9-16',
  },
};
const PAGE_IDS = Object.keys(PAGES) as PageId[];
const EASY = PAGE_IDS.filter((id) => PAGES[id].easy);
export const paintsOf = (id: PageId) => [...new Set(PAGES[id].areas.map((a) => a.paint))];

/* ---- trace and draw ---- */
/** Lines to trace in a box of 100 by 100, and the paint that fills the picture when they are done. */
export const TRACES: Record<string, { name: string; strokes: string[]; fills: [string, PaintId][] }> = {
  ball: { name: 'ball', strokes: ['M50 14A36 36 0 1 0 50.100 14', 'M18 34Q50 58 82 34'], fills: [['M50 14A36 36 0 1 0 50.100 14z', 'red'], ['M18 34Q50 58 82 34A36 36 0 0 0 18 34z', 'yellow']] },
  sun: { name: 'sun', strokes: ['M50 30A20 20 0 1 0 50.100 30', 'M50 20V6', 'M80 50H95', 'M50 80V94', 'M20 50H5'], fills: [['M50 30A20 20 0 1 0 50.100 30z', 'yellow']] },
  house: { name: 'house', strokes: ['M12 46L50 12L88 46', 'M20 46V88H80V46', 'M42 88V62H58V88'], fills: [['M12 46L50 12L88 46z', 'red'], ['M20 46V88H80V46z', 'yellow'], ['M42 88V62H58V88z', 'brown']] },
  fish: { name: 'fish', strokes: ['M70 50Q40 12 10 50', 'M10 50Q40 88 70 50', 'M70 50L92 28V72L70 50'], fills: [['M70 50Q40 12 10 50Q40 88 70 50z', 'orange'], ['M70 50L92 28V72z', 'yellow']] },
  kite: { name: 'kite', strokes: ['M50 6L80 36L50 70L20 36L50 6', 'M50 6V70', 'M20 36H80', 'M50 70Q36 80 50 86T56 96'], fills: [['M50 6L80 36H50z', 'yellow'], ['M50 6L20 36H50z', 'red'], ['M50 70L80 36H50z', 'blue'], ['M50 70L20 36H50z', 'green']] },
  boat: { name: 'boat', strokes: ['M10 62H90Q82 88 66 88H34Q18 88 10 62', 'M50 62V8', 'M50 10Q80 28 82 52H50'], fills: [['M10 62H90Q82 88 66 88H34Q18 88 10 62z', 'brown'], ['M50 10Q80 28 82 52H50z', 'light blue']] },
  cup: { name: 'cup', strokes: ['M20 22H68', 'M20 22L26 84H62L68 22', 'M67 34Q92 34 86 52Q82 66 64 66'], fills: [['M20 22L26 84H62L68 22z', 'light blue']] },
  star: { name: 'star', strokes: ['M50 8L62 38H94L68 57L78 90L50 70L22 90L32 57L6 38H38L50 8'], fills: [['M50 8L62 38H94L68 57L78 90L50 70L22 90L32 57L6 38H38z', 'yellow']] },
  flower: { name: 'flower', strokes: ['M50 28A10 10 0 1 0 50.100 28', 'M42 30Q30 4 50 6Q70 4 58 30', 'M60 36Q88 30 84 48Q76 62 57 46', 'M43 46Q24 62 16 48Q12 30 40 36', 'M50 50V94'], fills: [['M42 30Q30 4 50 6Q70 4 58 30z', 'pink'], ['M60 36Q88 30 84 48Q76 62 57 46z', 'pink'], ['M43 46Q24 62 16 48Q12 30 40 36z', 'pink'], ['M50 28A10 10 0 1 0 50.100 28z', 'yellow']] },
  mango: { name: 'mango', strokes: ['M54 26Q90 30 84 62Q74 92 44 88Q14 80 18 52Q24 26 54 26', 'M54 26V10', 'M54 16Q70 2 86 12Q76 26 54 16'], fills: [['M54 26Q90 30 84 62Q74 92 44 88Q14 80 18 52Q24 26 54 26z', 'orange'], ['M54 16Q70 2 86 12Q76 26 54 16z', 'green']] },
  drum: { name: 'drum', strokes: ['M18 20Q50 2 82 20Q50 34 18 20', 'M18 20L42 52L18 84', 'M82 20L58 52L82 84', 'M18 84Q50 102 82 84', 'M42 26L49 52L42 92', 'M60 26L52 52L60 92'], fills: [['M18 20L42 52L18 84Q50 102 82 84L58 52L82 20Q50 34 18 20z', 'orange'], ['M18 20Q50 2 82 20Q50 34 18 20z', 'light yellow']] },
  bus: { name: 'bus', strokes: ['M8 70V30H78L92 48V70H8', 'M20 40H36V52H20V40', 'M46 40H62V52H46V40', 'M28 64A9 9 0 1 0 28.100 64', 'M72 64A9 9 0 1 0 72.100 64'], fills: [['M8 70V30H78L92 48V70z', 'yellow'], ['M20 40H36V52H20z', 'light blue'], ['M46 40H62V52H46z', 'light blue'], ['M28 64A9 9 0 1 0 28.100 64z', 'black'], ['M72 64A9 9 0 1 0 72.100 64z', 'black']] },
};
export type TraceId = keyof typeof TRACES;
const TRACE_SETS: [TraceId[], TraceId[], TraceId[]] = [['ball', 'house', 'sun', 'cup', 'fish'], ['fish', 'kite', 'mango', 'boat', 'drum', 'house'], ['bus', 'star', 'flower', 'kite', 'boat', 'mango']];
/** Lines to warm up small hands: somebody travels along each one. */
const TRIPS: { d: string; rider: string; goal: string; say: string; done: string }[] = [
  { d: 'M12 50H86', rider: 'story/danfo.svg', goal: '🏫', say: 'Take the bus along the straight road to school.', done: 'You drew a straight line!' },
  { d: 'M12 54Q24 14 37 54T62 54T87 54', rider: '⛵', goal: '🏝️', say: 'Sail the boat over the waves.', done: 'You drew a wavy line!' },
  { d: 'M10 72L30 26L50 72L70 26L88 70', rider: '🐐', goal: '🌿', say: 'The goat climbs up and down the hills. Show it the way to the leaves.', done: 'You drew a zigzag line!' },
  { d: 'M12 22Q90 14 84 44T20 56T84 82', rider: '🐝', goal: '🌻', say: 'Help the bee fly round the bends to the flower.', done: 'You drew a curvy line!' },
  { d: 'M50 50Q58 42 62 52Q62 68 46 66Q28 60 34 40Q46 20 68 30Q88 44 82 70Q74 88 50 90', rider: '🐌', goal: '🥬', say: 'Follow the snail round and round.', done: 'You drew a spiral!' },
];

/* ---- playing with colours ---- */
const MIXES: [PaintId, PaintId, PaintId][] = [
  ['red', 'yellow', 'orange'], ['blue', 'yellow', 'green'], ['red', 'blue', 'purple'], ['red', 'white', 'pink'], ['blue', 'white', 'light blue'], ['black', 'white', 'grey'],
  ['yellow', 'white', 'light yellow'], ['red', 'black', 'dark red'], ['blue', 'black', 'dark blue'], ['yellow', 'black', 'dark green'],
];
export const mixOf = (a: PaintId, b: PaintId) => MIXES.find(([x, y]) => (x === a && y === b) || (x === b && y === a))!;
export const mixDone = ([a, b, c]: [PaintId, PaintId, PaintId]) => `${capital(a)} and ${b} make ${c}!`;
const COLOR_OF: { name: string; picture: string; paint: PaintId; not: PaintId[] }[] = [
  { name: 'a ripe tomato', picture: 'farm/tomato.svg', paint: 'red', not: ['blue', 'yellow', 'purple'] }, { name: 'a leaf', picture: 'farm/leaf.webp', paint: 'green', not: ['red', 'pink', 'blue'] },
  { name: 'a ripe banana', picture: 'farm/banana.svg', paint: 'yellow', not: ['purple', 'red', 'black'] }, { name: 'the sky on a sunny day', picture: 'farm/sun.webp', paint: 'light blue', not: ['brown', 'red', 'black'] },
  { name: 'a carrot', picture: 'farm/carrot.webp', paint: 'orange', not: ['blue', 'pink', 'brown'] }, { name: 'a cup of milk', picture: 'farm/milk.webp', paint: 'white', not: ['green', 'red', 'blue'] },
];

/* ---- steps ---- */
export type Tool = 'plain' | 'mirror';
export type ArtStep =
  | { kind: 'paint'; page: PageId; by: 'free' | 'numbers' | 'sums' }
  /** `begin` is a line that is already on the paper. `copy` is a picture to look at while drawing. */
  | { kind: 'draw'; say: string; tool: Tool; begin?: string; copy?: TraceId }
  | { kind: 'trace'; say: string; done: string; strokes: string[]; fills: [string, PaintId][]; rider?: string; goal?: string }
  | { kind: 'mix'; want: PaintId; pots: PaintId[]; tell: boolean }
  | { kind: 'shades'; paint: PaintId; count: number; start: number[] }
  | { kind: 'splat' };
export type ColorAsk = { say: string; done: string; picture: string; colors: PaintId[] };

export type ArtId = 'colour' | 'draw' | 'trace' | 'mix';
const paint = (id: PageId, by: 'free' | 'numbers' | 'sums'): ArtStep => ({ kind: 'paint', page: id, by });
const easy = (n: number) => EASY[n % EASY.length];
const any = (n: number) => PAGE_IDS[(n * 5) % PAGE_IDS.length];
const FREE = ['Draw anything you like!', 'Draw your family.', 'Draw your house.', 'Draw your favourite food.', 'Draw a big sun and the sky.', 'Draw your best friend.', 'Draw what you want to be when you grow up.', 'Draw a rainy day.', 'Draw an animal that you like.', 'Draw a party with many balloons.'];
const BEGIN: { say: string; begin: string }[] = [
  { say: 'Here is a circle. What can it become? Finish the picture.', begin: 'M80 75m-34 0a34 34 0 1 0 68 0a34 34 0 1 0 -68 0' },
  { say: 'Here is a wavy line. What can it become? Finish the picture.', begin: 'M20 80Q45 40 70 80T120 80T170 80' },
  { say: 'Here is a triangle. What can it become? Finish the picture.', begin: 'M100 30L145 105H55z' },
  { say: 'Here are two small dots. What can they become? Finish the picture.', begin: 'M80 62m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M120 62m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0' },
  { say: 'Here is a square. What can it become? Finish the picture.', begin: 'M66 45h64v64h-64z' },
];
const free = (n: number): ArtStep => ({ kind: 'draw', say: FREE[n % FREE.length], tool: 'plain' });
const begin = (n: number): ArtStep => ({ kind: 'draw', tool: 'plain', ...BEGIN[n % BEGIN.length] });
export const MIRROR = 'This is a magic mirror. Draw on one side, and look at the other side!';
const mirror: ArtStep = { kind: 'draw', say: MIRROR, tool: 'mirror' };
const trip = (n: number): ArtStep => { const { d, ...rest } = TRIPS[n % TRIPS.length]; return { kind: 'trace', ...rest, strokes: [d], fills: [] }; };
const a = (name: string) => `${/^[aeiou]/.test(name) ? 'an' : 'a'} ${name}`;
const picture = (level: Level, n: number): ArtStep => {
  const { name, strokes, fills } = TRACES[TRACE_SETS[level][n % TRACE_SETS[level].length]];
  return { kind: 'trace', say: `Trace the lines to draw ${a(name)}. Start at the yellow dot.`, done: `You drew ${a(name)}!`, strokes, fills };
};
const copy = (level: Level, n: number): ArtStep => { const id = TRACE_SETS[level][n % TRACE_SETS[level].length]; return { kind: 'draw', say: `Now draw ${a(TRACES[id].name)} by yourself.`, tool: 'plain', copy: id }; };
const mix = (n: number, pots: number): ArtStep => {
  const [x, y, want] = MIXES[n % (pots > 3 ? 7 : pots === 3 ? 5 : 3)];
  const others = shuffle((['red', 'yellow', 'blue', 'white', 'black'] as PaintId[]).filter((p) => p !== x && p !== y));
  return { kind: 'mix', want, pots: shuffle([x, y, ...others.slice(0, pots - 2)]), tell: pots === 2 };
};
const shades = (n: number, count: number): ArtStep => ({ kind: 'shades', paint: (['blue', 'green', 'red', 'purple', 'brown'] as PaintId[])[n % 5], count, start: mixedUp(count) });
export const colorAsk = (n: number, count: number): ColorAsk => {
  const c = COLOR_OF[n % COLOR_OF.length];
  return { say: `What colour is ${c.name}?`, done: `Yes! ${capital(c.name)} is ${c.paint}.`, picture: c.picture, colors: [c.paint, ...c.not.slice(0, count - 1)] };
};
type Part = ArtStep | ColorAsk;
export const BUILD_ART: Record<ArtId, [(v: number) => Part[], (v: number) => Part[], (v: number) => Part[]]> = {
  colour: [(v) => [paint(easy(v * 2), 'free'), paint(easy(v * 2 + 1), 'free')], (v) => [paint(easy(v), 'numbers'), paint(any(v * 2 + 1), 'free')], (v) => [paint(any(v), 'sums'), paint(any(v + 5), 'free')]],
  draw: [(v) => [free(v * 2), mirror], (v) => [begin(v), mirror, free(v * 2 + 1)], (v) => [begin(v + 1), mirror, free(v * 2)]],
  trace: [(v) => [trip(v), trip(v + 1), picture(0, v)], (v) => [trip(v + 2), picture(1, v), picture(1, v + 2), copy(1, v + 2)], (v) => [picture(2, v), picture(2, v + 3), copy(2, v + 3)]],
  mix: [(v) => [{ kind: 'splat' }, mix(v, 2), colorAsk(v, 3), mix(v + 1, 2)], (v) => [mix(v, 3), shades(v, 3), mix(v + 2, 3), colorAsk(v + 2, 4), { kind: 'splat' }], (v) => [mix(v + 1, 4), shades(v, 5), mix(v + 4, 5), mix(v + 3, 4), { kind: 'splat' }]],
};

/* ---- words ---- */
export const PAINT_FREE = 'Choose a colour, and tap a place to paint it. You choose!';
export const PAINT_NUMBERS = 'Every number has its own colour. Match the numbers.';
export const PAINT_SUMS = 'Work out each sum. The answer tells you which colour to use.';
export const paintDone = (id: PageId) => `Look at your beautiful ${PAGES[id].name}! It is in your gallery now.`;
export const OTHER_COLOR = 'Look at the number again. Which colour has that number?';
export const DRAWN = 'What a lovely picture! It is in your gallery now.';
export const mixSay = (want: PaintId) => `Which two colours make ${want}?`;
export const mixTell = (x: PaintId, y: PaintId) => `Put ${x} and ${y} in the bowl. What colour will they make?`;
export const wantSay = (want: PaintId) => `We want ${want}. Try two others.`;
export const SHADES = 'Tap the colours from the lightest to the darkest.';
export const SHADES_DONE = 'From light to dark. That is beautiful!';
export const LIGHTER = 'Find the lightest one that is left.';
export const SPLAT = 'Choose a colour, and tap the wall to splash paint. Watch the colours mix!';
export const SPLAT_DONE = 'What a colourful wall!';

export function artLines(s: ArtStep): string[] {
  switch (s.kind) {
    case 'paint': return s.by === 'free' ? [PAINT_FREE, paintDone(s.page)] : [s.by === 'sums' ? PAINT_SUMS : PAINT_NUMBERS, OTHER_COLOR, paintDone(s.page)];
    case 'draw': return [s.say, DRAWN];
    case 'trace': return [s.say, s.done];
    case 'mix': return [...(s.tell ? [mixTell(s.pots[0], s.pots[1])] : [mixSay(s.want), wantSay(s.want)]), ...s.pots.flatMap((x, i) => s.pots.slice(i + 1).map((y) => mixDone(mixOf(x, y))))];
    case 'shades': return [SHADES, LIGHTER, SHADES_DONE];
    case 'splat': return [SPLAT, SPLAT_DONE];
  }
}
