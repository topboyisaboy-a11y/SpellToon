// Three more stalls: Pepper and Tomato, Cloth, and Remember My List.
// As in content.ts, every spoken sentence is here, so run tools/school-voice.py after a change.
import { countSay, word } from '../school/content.ts';
import type { Fact, Level } from '../school/content.ts';
import { ITEMS, capital, mixedUp, shuffle } from './goods.ts';
import type { Card, ItemId } from './goods.ts';

export type MoreStallId = 'veg' | 'cloth' | 'list';

/* ---- things that are drawn (see Things.tsx) ---- */
export const VEG = {
  tomato: { many: 'tomatoes', colour: 'red' }, 'pepper-red': { many: 'peppers', colour: 'red' },
  okra: { many: 'okra', colour: 'green' }, 'pepper-green': { many: 'peppers', colour: 'green' },
  mango: { many: 'mangoes', colour: 'yellow' }, 'pepper-yellow': { many: 'peppers', colour: 'yellow' },
  onion: { many: 'onions', colour: 'purple' },
} as const;
export type VegId = keyof typeof VEG;
export type ClothId = `cloth-${0 | 1 | 2 | 3 | 4 | 5 | 6 | 7}`;
export type ThingId = VegId | ClothId;

export type Bin = 'red' | 'green' | 'yellow' | 'big' | 'small';
export interface Loose { veg: VegId; big: boolean; bin: Bin }

export type Place = 'head' | 'neck' | 'body' | 'legs' | 'hand' | 'feet';
export type WearId = 'gele' | 'beads' | 'dress' | 'sandals' | 'cap' | 'robe' | 'trousers' | 'shoes' | 'hijab' | 'gown' | 'bag';
export type DollId = 'girl' | 'boy' | 'amina';
export const DOLLS: Record<DollId, { her: string; wear: { id: WearId; place: Place }[]; ready: string }> = {
  girl: { her: 'her', wear: [{ id: 'dress', place: 'body' }, { id: 'gele', place: 'head' }, { id: 'beads', place: 'neck' }, { id: 'sandals', place: 'feet' }], ready: 'She is ready for the party!' },
  boy: { her: 'his', wear: [{ id: 'trousers', place: 'legs' }, { id: 'robe', place: 'body' }, { id: 'cap', place: 'head' }, { id: 'shoes', place: 'feet' }], ready: 'He is ready for the party!' },
  amina: { her: 'her', wear: [{ id: 'gown', place: 'body' }, { id: 'hijab', place: 'head' }, { id: 'bag', place: 'hand' }, { id: 'shoes', place: 'feet' }], ready: 'She is ready for the party!' },
};
/** Nobody wears these. They are there to make a child laugh. */
export const SILLY = ['🪣', '🥄'];

export type MoreStep =
  | { kind: 'sort'; bins: [Bin, Bin]; items: Loose[] }
  | { kind: 'gather'; veg: VegId; count: number }
  | { kind: 'count'; veg: VegId; count: number; options: number[] }
  | { kind: 'tens'; veg: VegId; count: number; options: number[] }
  | { kind: 'stacks'; veg: VegId; tens: number; options: number[] }
  | { kind: 'pattern'; row: ThingId[]; gap: number; options: ThingId[] }
  | { kind: 'same'; cloth: ClothId; options: ClothId[] }
  | { kind: 'dress'; doll: DollId; named: boolean; tray: (WearId | string)[] }
  | { kind: 'mirror'; left: number[] }
  | { kind: 'design'; doll: DollId }
  | { kind: 'recall'; list: ItemId[]; shelf: ItemId[] }
  | { kind: 'missing'; mat: ItemId[]; gone: ItemId; options: ItemId[] }
  | { kind: 'order'; say: string; cards: Card[]; done: string; start: number[] }
  | { kind: 'ask'; ask: { say: string; done: string; choices: Fact['choices'] } };

/* ---- lessons ---- */
const COLOURS: [Bin, Bin][] = [['red', 'green'], ['yellow', 'red'], ['green', 'yellow']];
const OF_COLOUR = { red: ['tomato', 'pepper-red'], green: ['okra', 'pepper-green'], yellow: ['mango', 'pepper-yellow'] } as Record<string, VegId[]>;

function sortColours(turn: number): MoreStep {
  const bins = COLOURS[turn % COLOURS.length];
  return { kind: 'sort', bins, items: shuffle(bins.flatMap((bin) => [...OF_COLOUR[bin], OF_COLOUR[bin][turn % 2]].map((veg) => ({ veg, big: true, bin })))) };
}
const sortSizes = (veg: VegId): MoreStep => ({
  kind: 'sort', bins: ['big', 'small'], items: shuffle([true, true, true, false, false, false].map((big) => ({ veg, big, bin: big ? 'big' : 'small' }))),
});
/** `shape` is a pattern such as 'ABB'; it is repeated to fill the row, with a gap at `gap`. */
function pattern(shape: string, things: ThingId[], gap: number, length = 6): MoreStep {
  const row = Array.from({ length }, (_, i) => things['ABC'.indexOf(shape[i % shape.length])]);
  return { kind: 'pattern', row, gap, options: shuffle(things) };
}
const near = (n: number, by = 1) => shuffle([n, n + by, n - by]);
/** Twenty-three mixed up as thirty-two is the mistake worth meeting. */
const placeValue = (n: number) => shuffle([...new Set([n, (n % 10) * 10 + Math.floor(n / 10), n + 10, n - 1])].filter((x) => x > 9 && x < 60).slice(0, 3));

export const clothId = (n: number) => `cloth-${n % 8}` as ClothId;

export function buildMore(stall: MoreStallId, level: Level, visit: number): MoreStep[] {
  const v = visit;
  if (stall === 'veg') {
    const veg = (n: number) => (['tomato', 'pepper-red', 'onion'] as VegId[])[(v + n) % 3];
    if (level === 0) {
      return [sortColours(v), { kind: 'gather', veg: veg(0), count: 2 + (v % 2) }, sortSizes(veg(1)), { kind: 'gather', veg: veg(2), count: 4 + (v % 2) }, sortColours(v + 1)];
    }
    if (level === 1) {
      const a = 8 + (v % 4);
      const b = 14 + (v % 6);
      return [
        { kind: 'count', veg: veg(0), count: a, options: near(a) }, pattern('ABB', ['tomato', 'pepper-yellow'], 5),
        { kind: 'gather', veg: veg(1), count: 7 + (v % 3) }, pattern(v % 2 ? 'AAB' : 'ABC', ['pepper-green', 'onion', ...(v % 2 ? [] : ['mango' as const])], 5),
        { kind: 'count', veg: veg(2), count: b, options: near(b) },
      ];
    }
    const a = 13 + (v % 6);
    const b = 21 + ((v + 2) % 6);
    const tens = (n: number, id: VegId): MoreStep => ({ kind: 'tens', veg: id, count: n, options: placeValue(n) });
    const stacks = (n: number, id: VegId): MoreStep => ({ kind: 'stacks', veg: id, tens: n, options: near(n * 10, 10) });
    return [tens(a, veg(0)), stacks(3 + (v % 2), veg(1)), pattern('ABBC', ['tomato', 'okra', 'pepper-yellow'], 4 + (v % 2), 8), tens(b, veg(2)), stacks(5 - (v % 2) * 3, veg(0))];
  }
  if (stall === 'cloth') {
    const doll = (['girl', 'boy', 'amina'] as DollId[])[v % 3];
    const nextDoll = (['girl', 'boy', 'amina'] as DollId[])[(v + 1) % 3];
    const c = (n: number) => clothId(v + n);
    const same = (n: number, step: number): MoreStep => ({ kind: 'same', cloth: c(n), options: shuffle([c(n), c(n + step), c(n + step * 2)]) });
    const dress = (named: boolean): MoreStep => ({ kind: 'dress', doll, named, tray: shuffle([...DOLLS[doll].wear.map((w) => w.id), ...(named ? [] : SILLY)]) });
    const design: MoreStep = { kind: 'design', doll: nextDoll };
    if (level === 0) return [same(0, 1), dress(true), same(3, 2), pattern('AB', [c(5), c(6)], 5), design];
    if (level === 1) return [pattern('ABB', [c(0), c(1)], 5), same(4, 3), dress(false), pattern('ABC', [c(2), c(3), c(5)], 5), design];
    const mirror = (): MoreStep => ({ kind: 'mirror', left: shuffle([0, 0, 1, 1, 2, 2]) });
    return [mirror(), { kind: 'order', ...COTTON, start: mixedUp(4) }, pattern('ABBC', [c(0), c(1), c(3)], 4 + (v % 2), 8), { kind: 'ask', ask: CLOTHES[v % CLOTHES.length] }, design];
  }
  const all = shuffle(Object.keys(ITEMS) as ItemId[]);
  // each step uses the next few things, so nothing repeats while the last list is still in mind
  let at = 0;
  const take = (n: number) => Array.from({ length: n }, () => all[at++ % all.length]);
  const recall = (n: number, others: number): MoreStep => {
    const list = take(n);
    return { kind: 'recall', list, shelf: shuffle([...list, ...take(others)]) };
  };
  const missing = (n: number): MoreStep => {
    const mat = take(n);
    const gone = mat[Math.floor(Math.random() * n)];
    return { kind: 'missing', mat, gone, options: shuffle([gone, ...take(2)]) };
  };
  if (level === 0) return [recall(2, 2), missing(3), recall(2, 3), missing(3), recall(3, 3)];
  if (level === 1) return [recall(3, 3), missing(4), recall(3, 5), missing(5), recall(4, 4)];
  return [recall(4, 4), missing(6), recall(4, 5), missing(6), recall(5, 4)];
}

export const COTTON = {
  say: 'Where does cloth come from? Put the pictures in order.',
  cards: [{ picture: 'cotton.svg', label: 'Cotton' }, { picture: '🧵', label: 'Thread' }, { picture: 'cloth.svg', label: 'Cloth' }, { picture: '👗', label: 'Dress' }],
  done: 'Cotton grows on farms in Nigeria. We spin it into thread and weave the thread into cloth.',
};
export const CLOTHES: { say: string; done: string; choices: Fact['choices'] }[] = [
  { say: 'Who is wearing an agbada?', done: 'An agbada is a big robe. It is worn on special days.', choices: [{ label: 'Tobi', image: 'wear-agbada.webp' }, { label: 'Ngozi', image: 'wear-stripes.webp' }, { label: 'Zainab', image: 'wear-hijab.webp' }] },
  { say: 'Who is wearing a gele?', done: 'A gele is a big head tie. It is folded round and round.', choices: [{ label: 'Bisi', image: 'wear-gele.webp' }, { label: 'Musa', image: 'wear-kaftan.webp' }, { label: 'Emeka', image: 'wear-red-cap.webp' }] },
  { say: 'Who is wearing beads and a red cap?', done: 'A red cap and beads are worn on very special days.', choices: [{ label: 'Emeka', image: 'wear-red-cap.webp' }, { label: 'Musa', image: 'wear-kaftan.webp' }, { label: 'Bisi', image: 'wear-gele.webp' }] },
];

/* ---- what Aunty Ada says ---- */
/** Numbers in words, up to fifty-nine. */
export const number = (n: number) => (n <= 20 ? word(n) : `${['twenty', 'thirty', 'forty', 'fifty'][Math.floor(n / 10) - 2]}${n % 10 ? `-${word(n % 10)}` : ''}`);
export const numberSay = (n: number) => `${capital(number(n))}.`;
export const sortSay = (bins: [Bin, Bin]) => `${capital(bins[0])} or ${bins[1]}? Put each one in its basket.`;
export const binSay = (bin: Bin) => `${capital(bin)}.`;
export const SORTED = 'You put them all in the right baskets.';
export const gatherSay = (veg: VegId, n: number) => `Put ${word(n)} ${VEG[veg].many} in the basket.`;
export const gathered = (veg: VegId, n: number) => `${capital(number(n))} ${VEG[veg].many}!`;
export const countThem = (veg: VegId) => `How many ${VEG[veg].many}? Tap each one to count.`;
export const NEXT_IN_ROW = 'Look at the pattern. What comes next?';
export const GAP_IN_ROW = 'Look at the pattern. Which one is missing?';
export const PATTERN_DONE = 'You found the pattern!';
export const tensSay = (veg: VegId) => `Put ten ${VEG[veg].many} in each basket.`;
export const tensAsk = (veg: VegId) => `No more tens! How many ${VEG[veg].many} altogether?`;
export const tensDone = (n: number) => {
  const tens = Math.floor(n / 10);
  return `${capital(word(tens))} ${tens > 1 ? 'tens' : 'ten'} and ${word(n % 10)} make ${number(n)}.`;
};
export const stacksSay = (veg: VegId) => `Each basket has ten ${VEG[veg].many}. How many altogether?`;
export const stacksDone = (tens: number) => `${capital(word(tens))} tens make ${number(tens * 10)}.`;
export const SAME_CLOTH = 'Find the same cloth.';
export const SAME_DONE = 'Yes, they are the same!';
const WHERE: Record<Place, (her: string) => string> = {
  head: (her) => `on ${her} head`, neck: (her) => `around ${her} neck`, body: (her) => `on ${her} body`,
  legs: (her) => `on ${her} legs`, hand: (her) => `in ${her} hand`, feet: (her) => `on ${her} feet`,
};
export const wearSay = (doll: DollId, i: number, named: boolean) => {
  const { her, wear } = DOLLS[doll];
  const where = WHERE[wear[i].place](her);
  return named ? `Put the ${wear[i].id} ${where}.` : `What goes ${where}?`;
};
export const SILLY_SAY = 'Ha ha! We do not wear that!';
export const MIRROR = 'Paint this side to match the other side.';
export const MIRROR_HINT = 'Look at the other side of the fold.';
export const MIRROR_DONE = 'Both sides are the same!';
export const DESIGN = 'Make your own cloth! Choose a shape and a colour.';
export const DESIGN_DONE = 'What a beautiful cloth! You made it.';
export const REMEMBER = 'Look at my list, and remember it!';
export const WHAT_WAS = 'What was on my list?';
export const itemSay = (item: ItemId) => `${capital(ITEMS[item])}.`;
export const NOT_ON_LIST = 'That was not on the list. Try again!';
export const LIST_DONE = 'You remembered everything!';
export const LOOK_WELL = 'Look carefully. Then cover them with the cloth!';
export const WHAT_GONE = 'Something is gone! What was it?';
export const goneDone = (item: ItemId) => `The ${ITEMS[item]} ${/s$/.test(ITEMS[item]) ? 'were' : 'was'} gone!`;

export const TAKE_HOME_MORE: Record<MoreStallId, [string, string, string]> = {
  veg: ['Find two red things at home.', 'Count the spoons in the kitchen.', 'Find lots of beans or bottle tops, and make groups of ten.'],
  cloth: ['Find a cloth at home with a pattern on it.', 'Draw a pattern on paper and colour it.', 'Fold a paper in half. Are both sides the same?'],
  list: ['Help someone at home remember two things to buy.', 'Close your eyes and name three things in the room.', 'Remember five things, then write them or draw them.'],
};

export function moreLines(): string[] {
  const lines = new Set<string>([
    SORTED, NEXT_IN_ROW, GAP_IN_ROW, PATTERN_DONE, SAME_CLOTH, SAME_DONE, SILLY_SAY, MIRROR, MIRROR_HINT, MIRROR_DONE, DESIGN, DESIGN_DONE,
    REMEMBER, WHAT_WAS, NOT_ON_LIST, LIST_DONE, LOOK_WELL, WHAT_GONE, COTTON.say, COTTON.done, ...CLOTHES.flatMap((c) => [c.say, c.done]),
    ...COLOURS.map(sortSay), sortSay(['big', 'small']), ...(['red', 'green', 'yellow', 'big', 'small'] as Bin[]).map(binSay),
    ...(Object.keys(ITEMS) as ItemId[]).flatMap((i) => [itemSay(i), goneDone(i)]), ...Object.values(TAKE_HOME_MORE).flat(),
    ...(Object.keys(DOLLS) as DollId[]).flatMap((d) => [DOLLS[d].ready, ...DOLLS[d].wear.flatMap((_, i) => [wearSay(d, i, true), wearSay(d, i, false)])]),
    ...Array.from({ length: 20 }, (_, i) => countSay(i + 1)), ...[10, 20, 30, 40, 50].map(numberSay),
  ]);
  for (let visit = 0; visit < 60; visit++) {
    for (const level of [0, 1, 2] as Level[]) {
      for (const s of buildMore('veg', level, visit)) {
        if (s.kind === 'gather') lines.add(gatherSay(s.veg, s.count)).add(gathered(s.veg, s.count));
        if (s.kind === 'count') lines.add(countThem(s.veg)).add(gathered(s.veg, s.count));
        if (s.kind === 'tens') lines.add(tensSay(s.veg)).add(tensAsk(s.veg)).add(tensDone(s.count));
        if (s.kind === 'stacks') lines.add(stacksSay(s.veg)).add(stacksDone(s.tens));
      }
    }
  }
  return [...lines];
}
