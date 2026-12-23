// Everything the school teaches, and every sentence Aunty Ada says.
// Clips are looked up by their text, so after changing a sentence run
// tools/school-voice.py to record it again.

export type Level = 0 | 1 | 2;
export type RoomId = 'abc' | 'numbers' | 'science' | 'world' | 'balloons' | 'pairs';

export const ROOMS: { id: RoomId; title: string; emoji: string; description: string; color: string }[] = [
  { id: 'abc', title: 'ABC Class', emoji: '✏️', description: 'Trace letters and build words.', color: '#f47745' },
  { id: 'numbers', title: '123 Class', emoji: '🚌', description: 'Count children onto the danfo.', color: '#ffc933' },
  { id: 'science', title: 'Science Lab', emoji: '🔬', description: 'Guess, then find out.', color: '#9675d8' },
  { id: 'world', title: 'Nigeria and the World', emoji: '🌍', description: 'Our flag, our cities, our planet.', color: '#16a56b' },
  { id: 'balloons', title: 'Balloon Pop', emoji: '🎈', description: 'Pop the right ones.', color: '#e95c5c' },
  { id: 'pairs', title: 'Find the Pair', emoji: '🃏', description: 'Turn the cards and remember.', color: '#37a6e6' },
];

export const AGES: { level: Level; label: string; difficulty: 'beginner' | 'growing' | 'challenge' }[] = [
  { level: 0, label: '3–4', difficulty: 'beginner' },
  { level: 1, label: '5', difficulty: 'growing' },
  { level: 2, label: '6–7', difficulty: 'challenge' },
];

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven',
  'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
export const word = (n: number) => NUMBER_WORDS[n];
export const Word = (n: number) => word(n)[0].toUpperCase() + word(n).slice(1);

/* ---- letters: strokes in a 100 x 100 box, in the order children write them ---- */
export interface Letter { name: string; picture: string; /** an emoji, or a drawing in assets/school where no emoji is right */ emoji: string; strokes: string[] }

const letter = (name: string, picture: string, emoji: string, ...strokes: string[]): Letter => ({ name, picture, emoji, strokes });

export const LETTERS: Letter[] = [
  letter('A', 'Ant', '🐜', 'M50 12L22 88', 'M50 12L78 88', 'M33 60H67'),
  letter('B', 'Bus', '🚌', 'M28 12V88', 'M28 12C78 12 78 48 28 48', 'M28 48C88 48 88 88 28 88'),
  letter('C', 'Cow', '🐄', 'M76 26C58 4 22 10 22 50C22 90 58 96 76 74'),
  letter('D', 'Drum', '🪘', 'M28 12V88', 'M28 12C92 12 92 88 28 88'),
  letter('E', 'Egg', '🥚', 'M30 12V88', 'M30 12H72', 'M30 50H66', 'M30 88H72'),
  letter('F', 'Fish', '🐟', 'M30 12V88', 'M30 12H72', 'M30 50H66'),
  letter('G', 'Goat', '🐐', 'M76 26C58 4 22 10 22 50C22 92 76 96 76 56H54'),
  letter('H', 'Hen', '🐔', 'M26 12V88', 'M74 12V88', 'M26 50H74'),
  letter('I', 'Insect', '🦗', 'M50 12V88'),
  letter('J', 'Jollof', 'jollof.svg', 'M62 12V66C62 94 28 94 28 68'),
  letter('K', 'Key', '🔑', 'M28 12V88', 'M72 12L28 52', 'M40 42L74 88'),
  letter('L', 'Lion', '🦁', 'M30 12V88H72'),
  letter('M', 'Mango', '🥭', 'M20 12V88', 'M20 12L50 62L80 12V88'),
  letter('N', 'Nose', '👃🏾', 'M26 12V88', 'M26 12L74 88V12'),
  letter('O', 'Orange', '🍊', 'M50 12C12 12 12 88 50 88C88 88 88 12 50 12'),
  letter('P', 'Pepper', '🌶️', 'M30 12V88', 'M30 12C84 12 84 52 30 52'),
  letter('Q', 'Queen', '👸🏾', 'M50 12C12 12 12 88 50 88C88 88 88 12 50 12', 'M58 66L80 90'),
  letter('R', 'Rain', '🌧️', 'M30 12V88', 'M30 12C84 12 84 52 30 52', 'M46 52L74 88'),
  letter('S', 'Sun', '☀️', 'M72 24C60 6 28 8 28 30C28 52 74 46 74 70C74 94 36 94 26 74'),
  letter('T', 'Tortoise', '🐢', 'M50 12V88', 'M22 12H78'),
  letter('U', 'Umbrella', '☂️', 'M26 12V58C26 98 74 98 74 58V12'),
  letter('V', 'Van', '🚐', 'M22 12L50 88L78 12'),
  letter('W', 'Water', '💧', 'M14 12L32 88L50 30L68 88L86 12'),
  letter('X', 'Box', '📦', 'M24 12L76 88', 'M76 12L24 88'),
  letter('Y', 'Yam', 'yam.svg', 'M24 12L50 50', 'M76 12L50 50V88'),
  letter('Z', 'Zebra', '🦓', 'M24 12H76L24 88H76'),
];
const byName = (names: string) => [...names].map((name) => LETTERS.find((l) => l.name === name)!);
/** Letters made of one or two easy strokes come first for the youngest. */
const EASY_LETTERS = byName('LTOIVCHU');

/** Before letters, small hands practise lines and curves. */
const PATHS = [
  { emoji: '🐐', goal: '🌿', stroke: 'M12 50H88', say: 'Help the goat walk to the grass.' },
  { emoji: '🚌', goal: '🏫', stroke: 'M12 76C30 10 70 10 88 76', say: 'Drive the bus over the hill to school.' },
  { emoji: '🐢', goal: '💧', stroke: 'M12 24L38 76L62 24L88 76', say: 'Help the tortoise zigzag to the water.' },
  { emoji: '🐔', goal: '🐣', stroke: 'M50 14C8 14 8 86 50 86C88 86 90 40 58 34', say: 'Lead the hen around to her chick.' },
  { emoji: '🌧️', goal: '🌱', stroke: 'M50 12V88', say: 'Bring the rain down to the little plant.' },
  { emoji: '🐟', goal: '🪸', stroke: 'M12 50C24 14 38 14 50 50C62 86 76 86 88 50', say: 'Help the fish swim along the waves.' },
];

const WORDS = [
  { word: 'yam', emoji: 'yam.svg', extra: 's' }, { word: 'bus', emoji: '🚌', extra: 'a' },
  { word: 'hen', emoji: '🐔', extra: 't' }, { word: 'sun', emoji: '☀️', extra: 'o' },
  { word: 'goat', emoji: '🐐', extra: 'm' }, { word: 'fish', emoji: '🐟', extra: 'u' },
  { word: 'drum', emoji: '🪘', extra: 'e' }, { word: 'pot', emoji: '🍲', extra: 'n' },
  { word: 'rain', emoji: '🌧️', extra: 'g' }, { word: 'milk', emoji: '🥛', extra: 'p' },
];

/* ---- science: a guess first, then the experiment gives the answer ---- */
interface Experiment {
  kind: 'water' | 'magnet' | 'bulb';
  ask: (name: string) => string;
  yes: string; no: string; yesArt: string; noArt: string;
  things: { name: string; emoji: string; yes: boolean; why: string }[];
}
export const EXPERIMENTS: Experiment[] = [
  {
    kind: 'water', yes: 'Float', no: 'Sink', yesArt: '⬆️', noArt: '⬇️',
    ask: (name) => `Will the ${name} float or sink?`,
    things: [
      { name: 'ball', emoji: '⚽', yes: true, why: 'The ball floats! It is full of air.' },
      { name: 'stone', emoji: '🪨', yes: false, why: 'The stone sinks! It is heavy for its size.' },
      { name: 'leaf', emoji: '🍃', yes: true, why: 'The leaf floats! It is very light.' },
      { name: 'key', emoji: '🔑', yes: false, why: 'The key sinks! It is small, but metal is heavy.' },
      { name: 'dry wood', emoji: '🪵', yes: true, why: 'The dry wood floats! That is why we can make boats from wood.' },
    ],
  },
  {
    kind: 'magnet', yes: 'It sticks', no: 'It stays', yesArt: '🧲', noArt: '✋🏾',
    ask: (name) => `Will the magnet pull the ${name}?`,
    things: [
      { name: 'paper clip', emoji: '📎', yes: true, why: 'Snap! The paper clip is made of steel. Magnets pull steel.' },
      { name: 'mango', emoji: '🥭', yes: false, why: 'The mango stays. Magnets do not pull fruit.' },
      { name: 'scissors', emoji: '✂️', yes: true, why: 'Snap! The blades are made of steel.' },
      { name: 'sock', emoji: '🧦', yes: false, why: 'The sock stays. Magnets do not pull cloth.' },
      { name: 'iron bolt', emoji: '🔩', yes: true, why: 'Snap! Magnets pull iron.' },
    ],
  },
  {
    kind: 'bulb', yes: 'Bulb lights', no: 'Stays dark', yesArt: '💡', noArt: '🌑',
    ask: (name) => `Can electricity pass through the ${name}?`,
    things: [
      { name: 'metal key', emoji: '🔑', yes: true, why: 'The bulb lights up! Electricity passes through metal.' },
      { name: 'dry wood', emoji: '🪵', yes: false, why: 'The bulb stays dark. Electricity does not pass through dry wood easily.' },
      { name: 'metal spoon', emoji: '🥄', yes: true, why: 'The bulb lights up! The spoon is metal too.' },
      { name: 'sock', emoji: '🧦', yes: false, why: 'The bulb stays dark. Dry cloth stops electricity.' },
      { name: 'coin', emoji: '🪙', yes: true, why: 'The bulb lights up! We use a tiny battery here. Never play with sockets or wires at home.' },
    ],
  },
];

/* ---- Nigeria and the world: see it, then find it ---- */
export interface Fact {
  photo: string; title: string; fact: string; ask: string;
  /** The first choice is the right one; they are shuffled when shown. */
  choices: { label: string; emoji?: string; photo?: string; /** a cut-out picture, by its address */ image?: string }[];
}
const place = (label: string, photo: string) => ({ label, photo });
const DANFO = place('Danfo', 'danfo');
const MARKET = place('Market', 'market');
const JOLLOF = place('Jollof rice', 'jollof');
const ABUJA = place('Abuja', 'abuja');
const LAGOS = place('Lagos', 'lagos');
const DURBAR = place('Durbar', 'durbar');
const EARTH = place('Earth', 'earth');

const FACTS: Fact[][] = [
  [
    { photo: 'danfo', title: 'Danfo', fact: 'This is a danfo. It is a yellow bus that carries people around Lagos.', ask: 'Where is the danfo?', choices: [DANFO, MARKET, JOLLOF] },
    { photo: 'market', title: 'Market', fact: 'This is a market. We buy tomatoes and peppers here.', ask: 'Where is the market?', choices: [MARKET, DANFO, EARTH] },
    { photo: 'jollof', title: 'Jollof rice', fact: 'This is jollof rice. It is red because of tomatoes and peppers.', ask: 'Where is the jollof rice?', choices: [JOLLOF, MARKET, DANFO] },
    { photo: 'earth', title: 'Earth', fact: 'This is the Earth. It is round like a ball, and we all live on it.', ask: 'Where is the Earth?', choices: [EARTH, JOLLOF, MARKET] },
  ],
  [
    { photo: 'abuja', title: 'Abuja', fact: 'This gate says, you are welcome. It is in Abuja, the capital city of Nigeria.', ask: 'Which picture shows Abuja?', choices: [ABUJA, LAGOS, MARKET] },
    { photo: 'lagos', title: 'Lagos', fact: 'This is Lagos, the biggest city in Nigeria. It has water all around.', ask: 'Which picture shows Lagos?', choices: [LAGOS, ABUJA, DURBAR] },
    { photo: 'durbar', title: 'Durbar', fact: 'This is the Durbar festival in Kano. People wear their finest clothes.', ask: 'Which picture shows the Durbar?', choices: [DURBAR, MARKET, LAGOS] },
    { photo: 'earth', title: 'Africa', fact: 'Look at the Earth from space. The big orange land is Africa. Nigeria is in Africa.', ask: 'Where is Nigeria?', choices: [{ label: 'In Africa', emoji: '🌍' }, { label: 'On the moon', emoji: '🌙' }, { label: 'Under the sea', emoji: '🐠' }] },
  ],
  [
    { photo: 'abuja', title: 'Our capital', fact: 'Abuja has been the capital of Nigeria since 1991. Before that, the capital was Lagos.', ask: 'Which city is the capital now?', choices: [{ label: 'Abuja' }, { label: 'Lagos' }, { label: 'Kano' }] },
    { photo: 'durbar', title: 'Many languages', fact: 'People in Nigeria speak more than five hundred languages. Hausa, Igbo and Yoruba are three of the biggest.', ask: 'Which one is a Nigerian language?', choices: [{ label: 'Hausa' }, { label: 'French' }, { label: 'Chinese' }] },
    { photo: 'lagos', title: 'Our states', fact: 'Nigeria has thirty-six states. Lagos is one of them.', ask: 'How many states does Nigeria have?', choices: [{ label: '36' }, { label: '12' }, { label: '50' }] },
    { photo: 'earth', title: 'Blue planet', fact: 'The Earth looks blue from space, because water covers most of it.', ask: 'What covers most of the Earth?', choices: [{ label: 'Water', emoji: '💧' }, { label: 'Sand', emoji: '🏜️' }, { label: 'Trees', emoji: '🌳' }] },
    { photo: 'earth', title: 'Day and night', fact: 'The Earth is always spinning. When our side turns to the sun, it is day. When it turns away, it is night.', ask: 'What makes night come?', choices: [{ label: 'Our side turns away from the sun', emoji: '🌍' }, { label: 'The sun switches off', emoji: '💡' }, { label: 'Clouds hide the sun', emoji: '☁️' }] },
  ],
];

/* ---- balloons ---- */
export interface Balloon { label: string; color: string; right: boolean; say: string }
const COLOURS = [
  { name: 'green', css: '#2fae5f' }, { name: 'yellow', css: '#ffd02e' }, { name: 'red', css: '#e8483f' },
  { name: 'blue', css: '#2f78e0' }, { name: 'orange', css: '#ff8f2b' }, { name: 'purple', css: '#8f5bd1' },
];
const NUMBER_RULES = [
  { say: 'Pop the even numbers. Two, four, six, eight!', right: ['2', '4', '6', '8', '10'], wrong: ['3', '5', '7', '9'] },
  { say: 'Pop the numbers bigger than ten.', right: ['11', '15', '20', '12'], wrong: ['9', '4', '7', '10', '2'] },
  { say: 'Pop the sums that make ten.', right: ['5+5', '7+3', '6+4', '9+1'], wrong: ['5+4', '8+1', '6+3', '7+2'] },
];

/* ---- pairs ---- */
export interface Card { pair: string; face: string; say: string }
const SUMS = [[3, 4], [5, 5], [6, 2], [4, 5], [6, 6], [3, 3]];

/* ---- a lesson is a short list of steps ---- */
export type Step =
  | { kind: 'path'; emoji: string; goal: string; stroke: string; say: string }
  | { kind: 'letter'; letter: Letter }
  | { kind: 'choose'; say: string; choices: Fact['choices']; done: string }
  | { kind: 'spell'; word: string; emoji: string; tiles: string[] }
  | { kind: 'board'; target: number }
  | { kind: 'sum'; on: number; change: number; options: number[] }
  | { kind: 'experiment'; experiment: number; thing: number }
  | { kind: 'flag' }
  | { kind: 'fact'; fact: Fact }
  | { kind: 'balloons'; say: string; balloons: Balloon[] }
  | { kind: 'pairs'; say: string; cards: Card[] };

function shuffle<T>(items: T[]): T[] {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** A few items from a list, starting further along on every visit. */
function turn<T>(items: T[], count: number, visit: number): T[] {
  return Array.from({ length: count }, (_, i) => items[(visit * count + i) % items.length]);
}

export const startsWith = (l: Letter) => (l.name === 'X' ? 'Box ends with X.' : `${l.picture} starts with ${l.name}.`);
const hunt = (l: Letter) => (l.name === 'X' ? 'Which one ends with X?' : `Which one starts with ${l.name}?`);

function huntStep(l: Letter): Step {
  const others = shuffle(LETTERS.filter((o) => o.name !== l.name && o.name !== 'X')).slice(0, 2);
  return {
    kind: 'choose', say: hunt(l), done: startsWith(l),
    choices: [l, ...others].map((o) => ({ label: o.picture, emoji: o.emoji })),
  };
}

const colourSay = (name: string) => `Pop all the ${name} balloons!`;
const letterSay = (name: string) => `Pop every letter ${name}!`;

function colourStep(target: number): Step {
  const others = shuffle(COLOURS.filter((_, i) => i !== target));
  const picks = [...Array(4).fill(COLOURS[target]), ...others.slice(0, 4), others[0]] as typeof COLOURS;
  return {
    kind: 'balloons', say: colourSay(COLOURS[target].name),
    balloons: shuffle(picks.map((c) => ({ label: '', color: c.css, right: c === COLOURS[target], say: `That one is ${c.name}.` }))),
  };
}

function letterBalloons(l: Letter): Step {
  const others = shuffle(LETTERS.filter((o) => o !== l)).slice(0, 5);
  return {
    kind: 'balloons', say: letterSay(l.name),
    balloons: shuffle([l, l, l, l, ...others]).map((o, i) => (
      { label: o.name, color: COLOURS[i % COLOURS.length].css, right: o === l, say: `That one is ${o.name}.` })),
  };
}

const SAME = 'Find the two pictures that are the same.';
const MATCH_LETTERS = 'Match each letter to its picture.';
const MATCH_SUMS = 'Match each sum to its answer.';
const sumSay = ([a, b]: number[]) => `${Word(a)} plus ${word(b)}.`;

const pictureCards = (letters: Letter[]): Card[] => shuffle(letters.flatMap((l) => {
  const card = { pair: l.name, face: l.emoji, say: `${l.picture}.` };
  return [card, { ...card }];
}));

const board = (target: number): Step => ({ kind: 'board', target });
function sum(on: number, change: number): Step {
  const answer = on + change;
  return { kind: 'sum', on, change, options: shuffle([answer, answer + 1, answer - 1]) };
}
const NUMBER_LESSONS: (() => Step[])[][] = [
  [
    () => [2, 3, 4, 5].map(board),
    () => [3, 5, 4, 6].map(board),
  ],
  [
    () => [board(7), sum(3, 2), board(10), sum(4, 3), board(8)],
    () => [board(9), sum(5, 2), board(11), sum(4, 4), board(12)],
  ],
  [
    () => [sum(8, 5), sum(9, -4), sum(9, 6), sum(12, -5), sum(14, 5)],
    () => [sum(7, 6), sum(11, -3), sum(8, 8), sum(15, -6), sum(13, 7)],
  ],
];

export function buildLesson(room: RoomId, level: Level, visit: number): Step[] {
  switch (room) {
    case 'abc':
      if (level === 0) {
        return [
          ...turn(PATHS, 3, visit).map((p): Step => ({ kind: 'path', ...p })),
          ...turn(EASY_LETTERS, 2, visit).map((l): Step => ({ kind: 'letter', letter: l })),
        ];
      }
      if (level === 1) return turn(LETTERS, 3, visit).flatMap((l): Step[] => [{ kind: 'letter', letter: l }, huntStep(l)]);
      return turn(WORDS, 5, visit).map((w): Step => ({ kind: 'spell', word: w.word, emoji: w.emoji, tiles: shuffle([...w.word, w.extra]) }));
    case 'numbers': {
      const lessons = NUMBER_LESSONS[level];
      return lessons[visit % lessons.length]();
    }
    case 'science':
      return EXPERIMENTS[level].things.map((_, thing): Step => ({ kind: 'experiment', experiment: level, thing }));
    case 'world': {
      const facts = FACTS[level].map((fact): Step => ({ kind: 'fact', fact }));
      return level === 2 ? facts : [{ kind: 'flag' }, ...facts];
    }
    case 'balloons':
      if (level === 0) return turn(COLOURS.map((_, i) => i), 4, visit).map(colourStep);
      if (level === 1) return turn(LETTERS, 4, visit).map(letterBalloons);
      return NUMBER_RULES.map((rule, r): Step => ({
        kind: 'balloons', say: rule.say,
        balloons: shuffle([...rule.right, ...rule.wrong]).map((label, i) => (
          { label, color: COLOURS[(i + r) % COLOURS.length].css, right: rule.right.includes(label), say: NOT_THAT })),
      }));
    case 'pairs':
      if (level === 0) {
        const letters = turn(LETTERS, 7, visit);
        return [
          { kind: 'pairs', say: SAME, cards: pictureCards(letters.slice(0, 3)) },
          { kind: 'pairs', say: SAME, cards: pictureCards(letters.slice(3)) },
        ];
      }
      if (level === 1) {
        return [{
          kind: 'pairs', say: MATCH_LETTERS,
          cards: shuffle(turn(LETTERS.filter((l) => l.name !== 'X'), 6, visit).flatMap((l) => [
            { pair: l.name, face: l.name, say: `${l.name}.` }, { pair: l.name, face: l.emoji, say: `${l.picture}.` }])),
        }];
      }
      return [{
        kind: 'pairs', say: MATCH_SUMS,
        cards: shuffle(SUMS.flatMap(([a, b]) => [
          { pair: `${a + b}`, face: `${a}+${b}`, say: sumSay([a, b]) }, { pair: `${a + b}`, face: `${a + b}`, say: `${Word(a + b)}.` }])),
      }];
  }
}

/* ---- what Aunty Ada says ---- */
export const HELLO = 'Good morning! I am Aunty Ada. Pick a door, and let us learn!';
export const PRAISE = ['Well done!', 'You did it!', 'Fantastic!', 'Great work!'];
export const NOT_THAT = 'Not that one. Try again!';
export const FLAG = 'Paint the flag of Nigeria. Green, white, green!';
export const FLAG_HINT = 'Almost! Green goes on the two sides, and white goes in the middle.';
export const FLAG_DONE = 'That is our flag! Green is for our rich land. White is for peace.';
export const GUESSED = 'You guessed it!';
export const SURPRISE = 'Surprise!';
export const NEED_MORE = 'We need more children. Keep going!';
export const TOO_MANY = 'That is too many. Tap a window to let one off.';
export const COUNT_AGAIN = 'Not quite. Count them one by one.';
export const PATH_DONE = 'You made it!';

export const traceSay = (l: Letter) => `Trace the letter ${l.name}. Start at the yellow dot.`;
export const spellSay = (w: string) => `Build the word: ${w}.`;
export const spellDone = (w: string) => `You made ${w}!`;
export const boardSay = (n: number) => `Put ${word(n)} children on the bus.`;
export const boardDone = (n: number) => `${Word(n)} children! Off we go!`;
export const countSay = (n: number) => `${Word(n)}.`;
export const sumAsk = (on: number, change: number) => (change > 0
  ? `${Word(on)} children are on the bus. ${Word(change)} more get on. How many now?`
  : `${Word(on)} children are on the bus. ${Word(-change)} get off. How many are left?`);
export const sumDone = (on: number, change: number) => (change > 0
  ? `${Word(on)} and ${word(change)} make ${word(on + change)}.`
  : `${Word(on)} take away ${word(-change)} leaves ${word(on + change)}.`);

/** Something to do away from the screen, with someone at home. */
export const TAKE_HOME: Record<RoomId, string[]> = {
  abc: ['Draw a long road in the sand with your finger.', 'Find something at home that starts with the letter B.', 'Write the word sun, and show someone at home.'],
  numbers: ['Count the spoons at home with someone.', 'Count ten steps out loud with someone.', 'How many people live in your home? Count them and add two.'],
  science: ['Ask a grown-up to help you test what floats in a bowl of water.', 'Look for things made of metal at home.', 'Ask a grown-up what in your home uses electricity.'],
  world: ['Look for something green and something white at home.', 'Ask someone at home which town they were born in.', 'Ask someone at home to teach you a greeting in their language.'],
  balloons: ['Find something red and something yellow at home.', 'Find the first letter of your name on something at home.', 'Find an even number at home.'],
  pairs: ['Find two shoes that match.', 'Find two things that start with the same letter.', 'Ask someone at home to give you a sum.'],
};

export function allLines(): string[] {
  const numbers = NUMBER_WORDS.map((_, n) => n).slice(1);
  const lessons = NUMBER_LESSONS.flat().flatMap((make) => make());
  return [...new Set([
    HELLO, ...PRAISE, NOT_THAT, FLAG, FLAG_HINT, FLAG_DONE, GUESSED, SURPRISE, NEED_MORE, TOO_MANY, COUNT_AGAIN, PATH_DONE,
    ...LETTERS.flatMap((l) => [traceSay(l), startsWith(l), hunt(l), letterSay(l.name), `That one is ${l.name}.`, `${l.name}.`, `${l.picture}.`]),
    ...PATHS.map((p) => p.say),
    ...WORDS.flatMap((w) => [spellSay(w.word), spellDone(w.word)]),
    ...numbers.map(countSay),
    ...lessons.flatMap((s) => (s.kind === 'board' ? [boardSay(s.target), boardDone(s.target)]
      : s.kind === 'sum' ? [sumAsk(s.on, s.change), sumDone(s.on, s.change)] : [])),
    ...EXPERIMENTS.flatMap((e) => e.things.flatMap((t) => [e.ask(t.name), t.why])),
    ...FACTS.flat().flatMap((f) => [f.fact, f.ask]),
    ...COLOURS.flatMap((c) => [colourSay(c.name), `That one is ${c.name}.`]),
    ...NUMBER_RULES.map((r) => r.say),
    SAME, MATCH_LETTERS, MATCH_SUMS, ...SUMS.map(sumSay),
    ...Object.values(TAKE_HOME).flat(),
  ])];
}

export const clipName = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
