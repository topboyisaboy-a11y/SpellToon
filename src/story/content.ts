// Storyland. Every question, word and spoken sentence of its eight games is here; the picture books are in stories.ts.
// After a change, run tools/school-voice.py so that Aunty Ada can say the new lines.
import type { Level } from '../school/content.ts';
import { capital, mixedUp, shuffle } from '../market/goods.ts';
import type { Card } from '../market/goods.ts';
import { linesOf as sharedLines } from '../market/old.ts';
import type { OldStep, Pair } from '../market/old.ts';
import { STORIES, art } from './stories.ts';
import type { Page, Picture, Place, Question, Story, Thing } from './stories.ts';

export type StoryId = 'time' | 'words' | 'next' | 'rhyme' | 'feel' | 'build' | 'make' | 'stage';

export const STORY_GAMES: { id: StoryId; title: string; emoji: string; description: string; picture: string }[] = [
  { id: 'time', title: 'Story Time', emoji: '📚', description: 'Open a picture book and listen.', picture: art('tortoise-cap') },
  { id: 'words', title: 'Picture Match', emoji: '🖼️', description: 'Match pictures with words.', picture: art('long_drum.webp') },
  { id: 'next', title: 'What Happens Next?', emoji: '🔎', description: 'Use the clues and tell the story.', picture: art('hatching_chick.webp') },
  { id: 'rhyme', title: 'Rhyme Time', emoji: '🥁', description: 'Find rhymes and drum out words.', picture: art('goat.webp') },
  { id: 'feel', title: 'Feelings', emoji: '😊', description: 'How does each friend feel?', picture: art('face-happy') },
  { id: 'build', title: 'Build a Sentence', emoji: '🧱', description: 'Put the words in the right order.', picture: art('musa-happy') },
  { id: 'make', title: 'Make a Story', emoji: '✏️', description: 'You choose, and a new book opens.', picture: art('kite.webp') },
  { id: 'stage', title: 'Moonlight Stage', emoji: '🌙', description: 'Listen, and move the actors.', picture: art('owl.webp') },
];

const card = (name: string, label: string): Card => ({ picture: art(name), label });
const from = <T,>(list: T[], start: number, count: number) => Array.from({ length: count }, (_, i) => list[(start + i) % list.length]);

/* ---- words ---- */
const W = {
  cat: 'cat.webp', dog: 'dog.webp', bus: 'danfo', sun: 'sun.webp', egg: 'egg.webp', pot: 'pot_of_food.webp', bed: 'bed.webp', cup: 'cup_with_straw.webp',
  drum: 'long_drum.webp', goat: 'goat.webp', tree: 'deciduous_tree.webp', boat: 'canoe.webp', fish: 'fish.webp', frog: 'frog.webp', moon: 'full_moon.webp', star: 'star.webp', kite: 'kite.webp', ball: 'soccer_ball.webp',
  umbrella: 'umbrella.webp', tortoise: 'tortoise', elephant: 'elephant.webp', butterfly: 'butterfly.webp', pineapple: 'pineapple.webp', banana: 'banana.webp', basket: 'basket.webp', rainbow: 'rainbow.webp', monkey: 'monkey.webp', yam: 'yam-out',
  coat: 'coat.webp', bee: 'bee.webp', key: 'key.webp', hat: 'top_hat.webp', bat: 'bat.webp', spoon: 'spoon.webp', car: 'automobile.webp', jar: 'jar.webp', house: 'house.webp', mouse: 'mouse.webp', cake: 'birthday_cake.webp', snake: 'snake.webp',
  bread: 'bread.webp', rain: 'rain.webp', train: 'locomotive.webp', box: 'package.webp', fox: 'fox.webp', leg: '🦵🏾', sock: 'socks.webp', clock: 'alarm_clock.webp', lock: '🔒', bell: 'bell.webp', shell: '🐚', rice: 'cooked_rice.webp', ice: 'ice.webp', book: 'closed_book.webp',
  tomato: 'tomato.webp', mango: 'mango.webp', coconut: 'coconut.webp', watermelon: 'watermelon.webp', crocodile: 'crocodile.webp', spider: 'spider.webp', rabbit: 'rabbit.webp', carrot: 'carrot.webp', chick: 'chick.webp', owl: 'owl.webp',
};
export type WordId = keyof typeof W;
export const wordOf = (id: WordId) => (W[id].match(/^[a-z]/) ? art(W[id]) : W[id]);
const picture = (id: WordId): Card => ({ picture: wordOf(id), label: capital(id) });
const text = (label: string): Card => ({ picture: '', label });
export const wordSay = (id: string) => `${capital(id)}.`;

const SHORT: WordId[] = ['cat', 'bus', 'dog', 'sun', 'pot', 'egg', 'bed', 'cup'];
const MIDDLE: WordId[] = ['drum', 'goat', 'tree', 'frog', 'moon', 'kite', 'star', 'boat', 'fish', 'ball'];
const LONG: WordId[] = ['umbrella', 'tortoise', 'pineapple', 'elephant', 'basket', 'butterfly', 'rainbow', 'banana', 'monkey', 'spider'];

const together = (a: string, b: string, x: string, y: string): Pair => ({ a: card(a, x), b: card(b, y) });
const TOGETHER: Pair[] = [
  together('running_shoe.webp', 'socks.webp', 'Shoe', 'Sock'), together('rain.webp', 'umbrella.webp', 'Rain', 'Umbrella'), together('chick.webp', 'egg.webp', 'Chick', 'Egg'),
  together('toothbrush.webp', 'face-happy', 'Brush', 'Teeth'), together('key.webp', 'door.webp', 'Key', 'Door'), together('honey_pot.webp', 'bee.webp', 'Honey', 'Bee'),
  together('soap.webp', 'bucket.webp', 'Soap', 'Water'), together('crayon.webp', 'artist_palette.webp', 'Crayon', 'Paint'),
];

/* ---- sentences ---- */
interface Sentence extends Picture { text: string }
const line = (text: string, place: Place, ...things: Thing[]): Sentence => ({ text, place, things });
const FIRST: (Sentence & { who: WordId | null; ask: string; end: [WordId, WordId, WordId] })[] = [
  { ...line('The hen sat on an egg.', 'compound', ['egg.webp', 52, 92, 13], ['hen', 52, 84, 34]), who: null, ask: '', end: ['egg', 'bus', 'moon'] },
  { ...line('The cat is on the bed.', 'room', ['bed.webp', 55, 92, 58], ['cat.webp', 60, 70, 24]), who: 'cat', ask: 'Who is on the bed?', end: ['bed', 'spoon', 'train'] },
  { ...line('The monkey ate a banana.', 'forest', ['monkey.webp', 42, 90, 34], ['banana.webp', 68, 80, 18]), who: 'monkey', ask: 'Who ate a banana?', end: ['banana', 'drum', 'clock'] },
  { ...line('The goat is in the boat.', 'river', ['goat.webp', 52, 76, 28], ['canoe.webp', 52, 92, 54]), who: 'goat', ask: 'Who is in the boat?', end: ['boat', 'jar', 'egg'] },
  { ...line('The dog can see the moon.', 'night', ['dog.webp', 58, 92, 28]), who: 'dog', ask: 'Who can see the moon?', end: ['moon', 'sock', 'fish'] },
  { ...line('The frog has a big drum.', 'compound', ['frog.webp', 36, 92, 30], ['long_drum.webp', 66, 92, 26]), who: 'frog', ask: 'Who has a big drum?', end: ['drum', 'tree', 'bee'] },
];
const EASY_LINES: Sentence[] = [
  line('I can jump.', 'compound', ['tobi-happy-up', 50, 84, 24]),
  line('The dog ran.', 'road', ['dog.webp', 55, 92, 32]),
  line('I see a kite.', 'farm', ['kite.webp', 62, 46, 24], ['ife-happy-reach', 32, 92, 23]),
  line('Musa has a drum.', 'compound', ['musa-happy', 38, 92, 24], ['long_drum.webp', 64, 92, 24]),
  line('The bus is yellow.', 'road', ['danfo', 50, 90, 62]),
  line('Goat is in bed.', 'room', ['bed.webp', 55, 92, 58], ['goat.webp', 60, 72, 28]),
  line('We like rice.', 'kitchen', ['table', 50, 94, 60], ['cooked_rice.webp', 50, 76, 26], ['zara-happy', 14, 94, 20], ['tobi-happy', 86, 94, 20]),
];
const HARD_LINES: Sentence[] = [
  line('The little bird sings in the tree.', 'forest', ['deciduous_tree.webp', 50, 96, 66], ['weaver.webp', 50, 52, 22]),
  line('Zara reads a book every night.', 'room', ['bed.webp', 72, 92, 44], ['zara-happy', 32, 92, 23], ['open_book.webp', 50, 92, 18]),
  line('The yellow bus stops at school.', 'road', ['school.webp', 26, 70, 42], ['danfo', 62, 92, 48]),
  line('Grandma tells us a funny story.', 'night', ['grandma-happy', 50, 94, 25], ['tobi-happy', 22, 94, 19], ['ife-happy', 78, 94, 19]),
  line('Amina found a purse on the ground.', 'market', ['amina-surprised', 34, 94, 22], ['purse.webp', 64, 92, 18]),
  line('Musa will visit his friend today.', 'compound', ['musa-happy-reach', 34, 92, 22], ['tobi-happy-up', 70, 92, 22]),
  line('Tortoise wants to go to the party.', 'sky', ['tortoise-wings', 40, 88, 38], ['balloon.webp', 76, 70, 18]),
];

/* ---- what happens next ---- */
interface Scene extends Question, Picture {}
const scene = (say: string, done: string, place: Place, things: Thing[], ...options: [string, string][]): Scene => ({ say, done, place, things, options: options.map(([name, label]) => card(name, label)) });
const CLUES: [Scene[], Scene[], Scene[]] = [
  [
    scene('Little Chick is hungry. What happens next?', 'He eats some corn. Peck, peck, peck!', 'compound', [['chick.webp', 50, 92, 30]], ['ear_of_corn.webp', 'He eats corn'], ['danfo', 'He drives a bus']),
    scene('Dark clouds are coming. What happens next?', 'Rain! Dark clouds bring rain.', 'mud', [['cloud-dark.webp', 34, 46, 36], ['zara-surprised', 66, 94, 22]], ['rain.webp', 'It rains'], ['birthday_cake.webp', 'Cakes fall']),
    scene('It is very late, and Musa is so tired. What happens next?', 'He goes to bed. Good night, Musa!', 'room', [['musa-tired', 50, 94, 26]], ['bed.webp', 'He goes to bed'], ['soccer_ball.webp', 'He plays ball']),
    scene('Mummy Hen sits on her egg for many days. What happens next?', 'Crack! Out comes a baby chick.', 'compound', [['egg.webp', 50, 92, 14], ['hen', 50, 84, 34]], ['hatching_chick.webp', 'A chick comes out'], ['fish.webp', 'A fish comes out']),
    scene("Tobi's hands are full of mud. What happens next?", 'He washes his hands with soap and water.', 'mud', [['tobi-surprised', 50, 94, 26]], ['soap.webp', 'He washes them'], ['bread.webp', 'He eats bread']),
  ],
  [
    scene('Goat sees an open door. There is yam on the table. What happens next?', 'Goat eats the yam! Next time, close the door.', 'kitchen', [['table', 66, 92, 44], ['yam-out', 66, 76, 18], ['goat.webp', 24, 92, 32]], ['yam-out', 'Goat eats the yam'], ['closed_book.webp', 'Goat reads a book'], ['bed.webp', 'Goat goes to bed']),
    scene('Zara blows more and more air into her balloon. What happens next?', 'Pop! Too much air, and the balloon bursts.', 'compound', [['zara-happy', 34, 92, 23], ['balloon.webp', 66, 86, 44]], ['thunder.webp', 'It goes pop'], ['cooked_rice.webp', 'It turns to rice'], ['tortoise', 'It walks away']),
    scene('Ife plants a seed, and she waters it every day. What happens next?', 'It grows and grows. Plants need water and sun.', 'farm', [['ife-happy', 36, 92, 23], ['bucket.webp', 62, 92, 18]], ['sunflower.webp', 'A plant grows'], ['running_shoe.webp', 'A shoe grows'], ['ice.webp', 'It turns to ice']),
    scene('Tobi left his ice in the hot sun. What happens next?', 'It melts. Now it is just water!', 'compound', [['sun.webp', 80, 32, 20], ['ice.webp', 50, 92, 22], ['tobi-calm', 22, 92, 22]], ['droplet.webp', 'It melts'], ['star.webp', 'It shines'], ['elephant.webp', 'It gets very big']),
    scene('Amina hears a knock at the door. What does she do first?', 'She asks a grown-up. That is the safe thing to do.', 'room', [['door.webp', 68, 92, 40], ['amina-surprised', 30, 94, 23]], ['mummy-calm', 'She tells Mummy'], ['kite.webp', 'She flies a kite'], ['bathtub.webp', 'She takes a bath']),
  ],
  [
    scene('Daddy comes in with a wet umbrella. What is it like outside?', 'It is raining. His wet umbrella is the clue.', 'room', [['daddy-calm', 40, 94, 27], ['umbrella_with_rain_drops.webp', 70, 92, 26]], ['rain.webp', 'Rainy'], ['sun.webp', 'Hot and sunny'], ['ice.webp', 'Full of ice']),
    scene('There is a cake, and everybody is singing to Ife. What day is it?', 'It is her birthday! The cake and the song are the clues.', 'compound', [['tobi-happy-up', 20, 92, 21], ['birthday_cake.webp', 50, 92, 26], ['ife-happy-up', 78, 92, 22]], ['wrapped_gift.webp', 'Her birthday'], ['school.webp', 'A school day'], ['bed.webp', 'Bedtime']),
    scene('Zara runs home with a cup and a very big smile. What happened at school?', 'She won! Her cup and her smile are the clues.', 'road', [['zara-proud', 40, 94, 24], ['trophy.webp', 64, 92, 22]], ['trophy.webp', 'She won a race'], ['closed_book.webp', 'She lost her book'], ['tooth.webp', 'Her tooth hurts']),
    scene('Dog has crumbs on his nose, and the bread is gone. Who ate it?', 'Dog did! The crumbs are the clue.', 'kitchen', [['table', 32, 92, 44], ['dog.webp', 74, 92, 34], ['cookie.webp', 60, 94, 8]], ['dog.webp', 'Dog'], ['elephant.webp', 'Elephant'], ['fish.webp', 'Fish']),
    scene('The street has no light, but Musa can still see the path. What is helping him?', 'The moon! It shines at night.', 'night', [['musa-happy', 50, 94, 23]], ['full_moon.webp', 'The moon'], ['drum.webp', 'A drum'], ['socks.webp', 'A sock']),
  ],
];
const MAYBE: Scene[] = ([
  ['A goat is driving a bus.', false, 'road', [['danfo', 54, 92, 60], ['goat.webp', 66, 60, 22]]],
  ['A girl is reading a book.', true, 'room', [['ife-happy', 42, 94, 25], ['open_book.webp', 64, 92, 22]]],
  ['An elephant is flying in the sky.', false, 'sky', [['elephant.webp', 50, 74, 42]]],
  ['A hen is sitting on her egg.', true, 'compound', [['egg.webp', 50, 92, 14], ['hen', 50, 84, 34]]],
  ['A fish is cooking rice.', false, 'kitchen', [['fish.webp', 34, 88, 30], ['cooked_rice.webp', 66, 92, 28]]],
  ['A boy is kicking a ball.', true, 'compound', [['tobi-happy-reach', 38, 92, 23], ['soccer_ball.webp', 66, 92, 13]]],
] as [string, boolean, Place, Thing[]][]).map(([say, real, place, things]) => {
  const both = [card('house.webp', 'Yes, really'), card('unicorn.webp', 'Only in a story')];
  return { say, done: real ? 'Yes! That can really happen.' : 'That is only in a story. It is fun to imagine!', place, things, options: real ? both : both.reverse() };
});
const DAYS: { say: string; done: string; cards: Card[] }[] = [
  { say: 'Musa gets ready for school. Put the pictures in order.', done: 'He wakes up, he has a bath, and he goes to school.', cards: [card('alarm_clock.webp', 'Wake up'), card('bathtub.webp', 'Bath'), card('school.webp', 'School')] },
  { say: 'How do we make dinner? Put the pictures in order.', done: 'We buy the food, we cook it, and we eat it.', cards: [card('basket.webp', 'Buy'), card('pot_of_food.webp', 'Cook'), card('fork_and_knife_with_plate.webp', 'Eat')] },
  { say: 'It is bedtime. Put the pictures in order.', done: 'We brush our teeth, we hear a story, and we sleep.', cards: [card('toothbrush.webp', 'Brush'), card('open_book.webp', 'Story'), card('sleeping_face.webp', 'Sleep')] },
];

/* ---- rhymes ---- */
const FAMILIES: WordId[][] = [
  ['goat', 'boat', 'coat'], ['cat', 'hat', 'bat'], ['tree', 'bee', 'key'], ['star', 'car', 'jar'], ['clock', 'sock', 'lock'],
  ['moon', 'spoon'], ['house', 'mouse'], ['cake', 'snake'], ['dog', 'frog'], ['bread', 'bed'], ['rain', 'train'], ['box', 'fox'], ['bell', 'shell'], ['rice', 'ice'], ['egg', 'leg'],
];
const family = (n: number) => FAMILIES[n % FAMILIES.length];
const VERSES: { say: string; word: WordId; not: [WordId, WordId]; done: string }[] = [
  { say: 'A big brown goat sat in a little...', word: 'boat', not: ['tree', 'egg'], done: 'A big brown goat sat in a little boat.' },
  { say: 'I look at the moon, and I eat with my...', word: 'spoon', not: ['sock', 'car'], done: 'I look at the moon, and I eat with my spoon.' },
  { say: 'A tiny grey mouse ran into the...', word: 'house', not: ['bell', 'rice'], done: 'A tiny grey mouse ran into the house.' },
  { say: 'The busy little bee lives high in the...', word: 'tree', not: ['boat', 'clock'], done: 'The busy little bee lives high in the tree.' },
  { say: 'The sleepy old cat sat on top of a...', word: 'hat', not: ['bread', 'star'], done: 'The sleepy old cat sat on top of a hat.' },
  { say: 'Look out for the snake! It wants some...', word: 'cake', not: ['key', 'moon'], done: 'Look out for the snake! It wants some cake.' },
  { say: 'The little green frog sat next to a...', word: 'dog', not: ['spoon', 'house'], done: 'The little green frog sat next to a dog.' },
];
const BEATS: { word: WordId; parts: string[] }[] = [
  { word: 'yam', parts: ['yam'] }, { word: 'mango', parts: ['man', 'go'] }, { word: 'monkey', parts: ['mon', 'key'] }, { word: 'drum', parts: ['drum'] }, { word: 'basket', parts: ['bas', 'ket'] }, { word: 'rabbit', parts: ['rab', 'bit'] },
  { word: 'tomato', parts: ['to', 'ma', 'to'] }, { word: 'banana', parts: ['ba', 'na', 'na'] }, { word: 'carrot', parts: ['car', 'rot'] }, { word: 'elephant', parts: ['e', 'le', 'phant'] }, { word: 'coconut', parts: ['co', 'co', 'nut'] }, { word: 'umbrella', parts: ['um', 'brel', 'la'] },
  { word: 'watermelon', parts: ['wa', 'ter', 'me', 'lon'] }, { word: 'crocodile', parts: ['cro', 'co', 'dile'] }, { word: 'butterfly', parts: ['but', 'ter', 'fly'] }, { word: 'pineapple', parts: ['pine', 'ap', 'ple'] },
];
const NUMBERS = ['', 'One beat', 'Two beats', 'Three beats', 'Four beats'];

/* ---- feelings ---- */
export type Mood = 'happy' | 'sad' | 'angry' | 'scared' | 'surprised' | 'tired' | 'proud';
export const MOODS: Mood[] = ['happy', 'sad', 'angry', 'scared', 'surprised', 'tired', 'proud'];
const face = (mood: Mood): Card => card(`face-${mood}`, capital(mood));
const MOMENTS: { say: string; mood: Mood; not: Mood[]; done: string; place: Place; who: string; things: Thing[] }[] = [
  { say: "Tobi's ball fell into the river. How does Tobi feel?", mood: 'sad', not: ['happy', 'proud', 'tired'], done: 'He is sad. It is all right to cry.', place: 'river', who: 'tobi', things: [['soccer_ball.webp', 74, 84, 12]] },
  { say: 'Grandma has come to visit Ife! How does Ife feel?', mood: 'happy', not: ['angry', 'sad', 'tired'], done: 'She is happy! We love to see our family.', place: 'compound', who: 'ife', things: [['grandma-happy', 74, 92, 24]] },
  { say: 'Boom! There is loud thunder. How does Musa feel?', mood: 'scared', not: ['happy', 'proud', 'tired'], done: 'He is scared. When you are scared, hold the hand of someone you trust.', place: 'mud', who: 'musa', things: [['thunder.webp', 74, 56, 34]] },
  { say: 'Somebody broke the toy that Zara made. How does Zara feel?', mood: 'angry', not: ['happy', 'proud', 'tired'], done: 'She is angry. When you are angry, stop and breathe slowly.', place: 'room', who: 'zara', things: [['danfo', 74, 92, 30], ['wrench.webp', 88, 92, 10]] },
  { say: 'Amina opens a box, and out jumps a frog! How does Amina feel?', mood: 'surprised', not: ['tired', 'sad', 'angry'], done: 'She is surprised! She did not know that it was there.', place: 'room', who: 'amina', things: [['package.webp', 72, 92, 26], ['frog.webp', 72, 72, 20]] },
  { say: 'Musa walked for a long, long time. How does Musa feel?', mood: 'tired', not: ['surprised', 'angry', 'scared'], done: 'He is tired. His body needs to rest.', place: 'north', who: 'musa', things: [['backpack.webp', 72, 92, 20]] },
  { say: 'Ife tied her own shoes for the first time. How does Ife feel?', mood: 'proud', not: ['sad', 'scared', 'angry'], done: 'She is proud. She kept trying, and she did it!', place: 'compound', who: 'ife', things: [['running_shoe.webp', 72, 92, 22]] },
  { say: 'Tobi cannot see Mummy in the busy market. How does Tobi feel?', mood: 'scared', not: ['proud', 'happy', 'tired'], done: 'He is scared. He stays in one place and asks a seller for help.', place: 'market', who: 'tobi', things: [['seller-calm', 76, 94, 24]] },
  { say: 'Zara planted a tree, and now it is tall. How does Zara feel?', mood: 'proud', not: ['angry', 'scared', 'tired'], done: 'She is proud. She took good care of it.', place: 'farm', who: 'zara', things: [['deciduous_tree.webp', 74, 92, 46]] },
];
const HELP: Question[] = [
  { say: 'Your friend is crying. What can you do?', done: 'Sit with your friend, and listen. That is kind.', options: [card('red_heart.webp', 'Sit with them'), { picture: '😂', label: 'Laugh at them' }] },
  { say: 'Your friend is using the toy that you want. What can you do?', done: 'Ask for a turn, and wait. Your turn will come.', options: [card('alarm_clock.webp', 'Ask, and wait'), card('running_shoe.webp', 'Grab it and run')] },
  { say: 'A new child is standing alone at school. What can you do?', done: 'Say, come and play with us! Now you have a new friend.', options: [card('soccer_ball.webp', 'Ask them to play'), card('door.webp', 'Walk away')] },
  { say: 'You broke a cup by mistake. What can you do?', done: 'Tell the truth. Everybody makes mistakes.', options: [card('mummy-calm', 'Tell a grown-up'), card('bed.webp', 'Hide it')] },
  { say: 'Somebody does something that makes you scared. What can you do?', done: 'Always tell a grown-up you trust. You are never in trouble for telling.', options: [card('grandma-calm', 'Tell someone I trust'), { picture: '🤐', label: 'Keep it a secret' }] },
];

/* ---- make a story ---- */
export type Part = 'who' | 'where' | 'find' | 'trouble' | 'end';
export const PART_SAY: Record<Part, string> = {
  who: 'Who is your story about?', where: 'Where do they go?', find: 'What do they find?', trouble: 'Oh no! What goes wrong?', end: 'How does your story end?',
};
type Choice = Card & { id: string };
const WHO: (Choice & { a: string; wide: number })[] = [
  { id: 'tortoise', ...card('tortoise', 'Tortoise'), a: 'a clever tortoise', wide: 32 }, { id: 'zara-happy', ...card('zara-happy', 'Zara'), a: 'a brave girl called Zara', wide: 23 },
  { id: 'monkey.webp', ...card('monkey.webp', 'Monkey'), a: 'a very funny monkey', wide: 32 }, { id: 'musa-happy', ...card('musa-happy', 'Musa'), a: 'a kind boy called Musa', wide: 23 },
  { id: 'elephant.webp', ...card('elephant.webp', 'Elephant'), a: 'a tiny elephant', wide: 34 }, { id: 'goat.webp', ...card('goat.webp', 'Goat'), a: 'a hungry goat', wide: 32 },
];
const WHERE: (Choice & { to: string; place: Place })[] = [
  { id: 'market', ...card('bg-market', 'Market'), to: 'the market', place: 'market' }, { id: 'river', ...card('bg-river', 'River'), to: 'the big river', place: 'river' }, { id: 'sky', ...card('bg-sky', 'Sky'), to: 'the top of the sky', place: 'sky' },
  { id: 'forest', ...card('bg-forest', 'Forest'), to: 'the quiet forest', place: 'forest' }, { id: 'sea', ...card('bg-sea', 'Beach'), to: 'the sandy beach', place: 'sea' }, { id: 'farm', ...card('bg-farm', 'Farm'), to: "Grandpa's farm", place: 'farm' },
];
const FIND: (Choice & { a: string })[] = [
  { id: 'long_drum.webp', ...card('long_drum.webp', 'Drum'), a: 'a drum that could talk' }, { id: 'egg.webp', ...card('egg.webp', 'Egg'), a: 'an egg as big as a house' }, { id: 'wrapped_gift.webp', ...card('wrapped_gift.webp', 'Present'), a: 'a present with no name on it' },
  { id: 'kite.webp', ...card('kite.webp', 'Kite'), a: 'a kite that could sing' }, { id: 'birthday_cake.webp', ...card('birthday_cake.webp', 'Cake'), a: 'a cake that never finished' }, { id: 'key.webp', ...card('key.webp', 'Key'), a: 'a shiny golden key' },
];
const TROUBLE: (Choice & { say: string })[] = [
  { id: 'rain.webp', ...card('rain.webp', 'Big rain'), say: 'But then big rain came down. Splash, splash, splash!' }, { id: 'lion.webp', ...card('lion.webp', 'A lion'), say: 'But then a lion jumped out. Roar!' },
  { id: 'wind.webp', ...card('wind.webp', 'Strong wind'), say: 'But then a strong wind blew everything away. Whoosh!' }, { id: 'mosquito.webp', ...card('mosquito.webp', 'A mosquito'), say: 'But then a noisy mosquito came. Zzzz! Nobody could sleep.' },
];
const END: (Choice & { say: string; things: Thing[] })[] = [
  { id: 'dance', ...card('ife-happy-up', 'They dance'), say: 'So everybody danced until the moon came out. The end!', things: [['ife-happy-up', 22, 94, 21], ['tobi-happy-up', 80, 94, 21]] },
  { id: 'eat', ...card('cooked_rice.webp', 'They eat'), say: 'So everybody sat down to eat jollof rice together. The end!', things: [['table', 74, 94, 40], ['cooked_rice.webp', 74, 78, 20]] },
  { id: 'friends', ...card('red_heart.webp', 'They make friends'), say: 'So they all said sorry, and they became best friends. The end!', things: [['red_heart.webp', 74, 60, 24]] },
  { id: 'sleep', ...card('sleeping_face.webp', 'They sleep'), say: 'So they went home, closed their eyes, and slept. The end!', things: [['bed.webp', 74, 94, 44]] },
];
export const PARTS: Record<Part, Choice[]> = { who: WHO, where: WHERE, find: FIND, trouble: TROUBLE, end: END };
/** What the child chose for each part, by id. */
export type Made = Partial<Record<Part, string>> & { color?: string };
const pick = <T extends Choice>(list: T[], id?: string) => list.find((item) => item.id === id);
export const COVERS = ['#e2483c', '#f4a62a', '#16a56b', '#2f7fd1', '#8a5cd0', '#f0527d'];

/** Turns the child's choices into a picture book. A part that is not chosen is left out, and any end is better than none. */
export function toStory(made: Made): Story | null {
  const who = pick(WHO, made.who);
  const where = pick(WHERE, made.where);
  const find = pick(FIND, made.find);
  if (!who || !where || !find) return null;
  const trouble = pick(TROUBLE, made.trouble);
  const end = pick(END, made.end) ?? END[0];
  const hero: Thing = [who.id, 34, 92, who.wide];
  const pages: Page[] = [
    { place: 'compound', things: [[who.id, 50, 92, who.wide + 6]], text: `Once upon a time, there was ${who.a}.` },
    { place: where.place, things: [hero], text: `One day, ${who.label} went to ${where.to}.` },
    { place: where.place, things: [[find.id, 70, 90, 30], hero], text: `Look! There was ${find.a}.` },
    ...(trouble ? [{ place: where.place, things: [[trouble.id, 74, 66, 40], hero] as Thing[], text: trouble.say }] : []),
    { place: end.id === 'sleep' ? 'room' : 'night', things: [...end.things, [who.id, end.id === 'dance' ? 51 : 32, 94, who.wide]], text: end.say },
  ];
  return { id: 'mine', title: 'My own story', color: made.color ?? COVERS[0], cover: { place: where.place, things: [hero, [find.id, 72, 90, 28]] }, pages, moral: '', questions: [], retell: [] };
}

/* ---- the moonlight stage ---- */
export type SpotId = 'roof' | 'tree' | 'boat' | 'house' | 'drum';
/** Where an actor stands on the stage (the middle of its feet), in %. */
export const SPOTS: Record<SpotId, { x: number; y: number; words: string }> = {
  roof: { x: 42.5, y: 43, words: 'on the roof' }, tree: { x: 14, y: 78, words: 'under the tree' }, boat: { x: 80, y: 86, words: 'in the boat' }, house: { x: 66, y: 66, words: 'beside the house' }, drum: { x: 44, y: 79, words: 'on the drum' },
};
const SPOT_IDS = Object.keys(SPOTS) as SpotId[];
export type ActorId = 'cat' | 'owl' | 'monkey' | 'dog' | 'tortoise' | 'frog';
const ACTORS: ActorId[] = ['cat', 'owl', 'monkey', 'dog', 'tortoise', 'frog'];
export const actor = (id: ActorId) => wordOf(id);
export interface Move { actor: ActorId; spot: SpotId }
export const placeSay = (m: Move) => `Put the ${m.actor} ${SPOTS[m.spot].words}.`;
export const placeDone = (m: Move) => `The ${m.actor} is ${SPOTS[m.spot].words}.`;

/* ---- steps ---- */
export interface Option extends Card { right: boolean }
export type StoryStep =
  | Extract<OldStep, { kind: 'one' | 'link' | 'order' | 'pairs' }>
  | { kind: 'book'; story: Story }
  /** Put the pages of a story in order again. */
  | { kind: 'retell'; story: Story; pages: number[]; start: number[] }
  /** A scene, a picture or some words on top, and answers under it. */
  | { kind: 'ask'; say: string[]; done: string[]; scene?: Picture; top?: string; words?: string; hidden?: boolean; look: 'cards' | 'words' | 'faces' | 'scenes'; options: Option[]; scenes?: Picture[] }
  | { kind: 'beats'; word: WordId; parts: string[]; help: boolean }
  | { kind: 'build'; sentence: Sentence; start: number[] }
  | { kind: 'mould'; mood: Mood; choices: Mood[] }
  | { kind: 'breathe'; times: number }
  | { kind: 'make'; parts: { part: Part; options: string[] }[] }
  | { kind: 'cover' }
  /** Actors go to their places. `atOnce` instructions are heard together. */
  | { kind: 'place'; moves: Move[]; atOnce: number; spots: SpotId[]; actors: ActorId[] };

const mix = (options: Card[]): Option[] => shuffle(options.map((o, i) => ({ ...o, right: i === 0 })));
const ask = (q: Question, rest: Partial<Extract<StoryStep, { kind: 'ask' }>> = {}): StoryStep => ({ kind: 'ask', say: [q.say], done: [q.done], look: 'cards', options: mix(q.options), ...rest });
const inScene = (s: Scene): StoryStep => ask(s, { scene: { place: s.place, things: s.things } });
const link = (pairs: Pair[], say: string, done: string, shadows = false): StoryStep => ({ kind: 'link', say, done, pairs, right: mixedUp(pairs.length), shadows });
const pairs = (ids: WordId[]): StoryStep => ({ kind: 'pairs', cards: ids.map(picture) });

/* story time */
const STEPS: Record<string, Level> = { goat: 0, rain: 0, yam: 0, cap: 1, purse: 1, bus: 1, birds: 2, light: 2, journey: 2 };
export const levelOf = (story: Story) => STEPS[story.id] ?? 0;
const ofLevel = (level: Level, n: number) => STORIES[level * 3 + (n % 3)];
const retell = (story: Story): StoryStep => ({ kind: 'retell', story, pages: story.retell, start: mixedUp(story.retell.length) });
export const buildBook = (story: Story): StoryStep[] => [{ kind: 'book', story }];
const lesson = (story: Story): StoryStep[] => [{ kind: 'book', story }, ...story.questions.map((q) => ask(q)), retell(story)];

/* picture match */
const readWord = (list: WordId[], n: number, others: number): StoryStep => {
  const [right, ...wrong] = from(list, n, others + 1);
  return { kind: 'ask', say: [findWord(right), startsSay(right)], done: [wordSay(right)], top: wordOf(right), look: 'words', options: mix([right, ...wrong].map(text)) };
};
const readPicture = (list: WordId[], n: number, others: number): StoryStep => {
  const [right, ...wrong] = from(list, n, others + 1);
  return { kind: 'ask', say: [READ_WORD], done: [wordSay(right)], words: right, look: 'cards', options: mix([right, ...wrong].map((id) => ({ picture: wordOf(id), label: '' }))) };
};
const wordLink = (list: WordId[], n: number, count: number): StoryStep => link(from(list, n, count).map((id) => ({ a: { picture: wordOf(id), label: '' }, b: text(id) })), JOIN_WORDS, WORDS_DONE);
const which = (list: Sentence[], n: number): StoryStep => {
  const [right, ...wrong] = from(list, n, 3);
  return { kind: 'ask', say: [WHICH_SENTENCE], done: [right.text], scene: right, look: 'words', options: mix([right, ...wrong].map((s) => text(s.text))) };
};
const seen = (list: Sentence[], n: number): StoryStep => {
  const some = from(list, n, 3);
  const options = shuffle(some.map((s, i) => ({ picture: '', label: s.text, right: i === 0 })));
  return { kind: 'ask', say: [READ_THIS], done: [some[0].text], words: some[0].text, look: 'scenes', options, scenes: options.map((o) => some.find((s) => s.text === o.label)!) };
};

/* rhymes */
const rhyme = (n: number, others: number): StoryStep => {
  const [asked, right] = family(n);
  const wrong = from([1, 2, 3, 4, 5], n, others).map((k) => family(n + k)[0]);
  const options = mix([right, ...wrong].map(picture));
  return { kind: 'ask', say: [rhymeSay(asked), ...options.map((o) => wordSay(o.label))], done: [rhymeDone(asked, right)], top: wordOf(asked), look: 'cards', options };
};
const notRhyme = (n: number): StoryStep => {
  const same = FAMILIES[n % 5];
  const odd = FAMILIES[5 + (n % 10)][0];
  const options = mix([odd, ...same].map(picture));
  return { kind: 'ask', say: [NOT_RHYME, ...options.map((o) => wordSay(o.label))], done: [`${capital(same[0])}, ${same[1]} and ${same[2]} rhyme.`], look: 'cards', options };
};
const rhymeLink = (n: number, count: number): StoryStep => link(from(FAMILIES, n, count).map(([a, b]) => ({ a: picture(a), b: picture(b) })), JOIN_RHYMES, RHYMES_DONE);
const verse = (n: number): StoryStep => {
  const { say, word, not, done } = VERSES[n % VERSES.length];
  return { kind: 'ask', say: [say, WHAT_WORD], done: [done], words: say, look: 'cards', options: mix([word, ...not].map(picture)) };
};
const beats = (n: number, first: number, help: boolean): StoryStep => ({ kind: 'beats', ...BEATS[first + (n % 6)], help });

/* feelings */
const moment = (n: number, others: number, first = 0): StoryStep => {
  const m = MOMENTS[first + (n % (first ? 5 : 4))];
  const things: Thing[] = [[`${m.who}-calm`, 34, 94, 25, 'before'], [`${m.who}-${m.mood}`, 34, 94, 25, 'after'], ...m.things];
  return { kind: 'ask', say: [m.say], done: [m.done], scene: { place: m.place, things }, look: 'faces', options: mix([m.mood, ...m.not.slice(0, others)].map(face)) };
};
const faceWord = (n: number, others: number): StoryStep => {
  const some = from(MOODS, n, others + 1);
  return { kind: 'ask', say: [faceSay(some[0])], done: [sameFace(some[0])], look: 'faces', options: mix(some.map((m) => ({ picture: art(`face-${m}`), label: '' }))) };
};
const mould = (n: number, count: number): StoryStep => ({ kind: 'mould', mood: MOODS[n % 7], choices: shuffle(from(MOODS, n, count)) });
const faceLink = (n: number, count: number): StoryStep => link(from(MOODS, n, count).map((m) => ({ a: { picture: art(`face-${m}`), label: '' }, b: text(m) })), JOIN_FACES, FACES_DONE);
const help = (n: number): StoryStep => ask(HELP[n % HELP.length]);

/* sentences */
const finish = (n: number): StoryStep => {
  const s = FIRST[n % FIRST.length];
  const short = `${s.text.split(' ').slice(0, -1).join(' ')}...`;
  return { kind: 'ask', say: [short, WHAT_WORD], done: [s.text], words: short, scene: s, hidden: true, look: 'cards', options: mix(s.end.map(picture)) };
};
const whoIs = (n: number): StoryStep => {
  const s = FIRST[1 + (n % 5)];
  const wrong = from(['elephant', 'fish', 'rabbit', 'snake'] as WordId[], n, 1);
  return { kind: 'ask', say: [s.text, s.ask], done: [s.text], scene: s, look: 'cards', options: mix([s.who!, ...wrong].map(picture)) };
};
const build = (list: Sentence[], n: number): StoryStep => {
  const sentence = list[n % list.length];
  return { kind: 'build', sentence, start: mixedUp(sentence.text.split(' ').length) };
};

/* making and telling */
const make = (n: number, parts: Part[], count: number): StoryStep => ({ kind: 'make', parts: parts.map((part, i) => ({ part, options: from(PARTS[part], n * count + i, Math.min(count, PARTS[part].length)).map((o) => o.id) })) });
const COVER: StoryStep = { kind: 'cover' };
const PIECES: Question[] = [
  { say: 'Which words start a story?', done: 'Once upon a time! That is how many stories start.', options: [text('Once upon a time'), text('The end')] },
  { say: 'Which words finish a story?', done: 'The end! Then we close the book.', options: [text('The end'), text('Once upon a time')] },
  { say: 'What do we call the name of a book?', done: 'The title. It is on the front of the book.', options: [text('The title'), text('The spoon')] },
];
const piece = (n: number): StoryStep => ask(PIECES[n % 3], { look: 'words' });
const title = (n: number): StoryStep => {
  const some = [STORIES[n % 9], STORIES[(n + 4) % 9], STORIES[(n + 7) % 9]];
  return { kind: 'ask', say: [WHICH_TITLE], done: [openSay(some[0])], scene: some[0].cover, look: 'words', options: mix(some.map((s) => text(s.title))) };
};

/* the stage */
const moves = (n: number, count: number): Move[] => from(ACTORS, n * 2, count).map((who, i) => ({ actor: who, spot: SPOT_IDS[(n * 3 + i * 2) % 5] }));
const place = (n: number, count: number, atOnce: number, spots: number, extra = 0): StoryStep => {
  const all = moves(n, count);
  const used = all.map((m) => m.spot);
  return { kind: 'place', moves: all, atOnce, spots: [...used, ...SPOT_IDS.filter((s) => !used.includes(s))].slice(0, spots), actors: shuffle([...all.map((m) => m.actor), ...from(ACTORS, n * 2 + count, extra)]) };
};
export const STAGE: Thing[] = [['deciduous_tree.webp', 13, 80, 30], ['long_drum.webp', 44, 94, 15], ['canoe.webp', 80, 96, 32]];
/** The stage with actors on it. The boat stands in front of whoever is in it. */
export const onStage = (cast: Move[]): Picture => ({ place: 'night', things: [STAGE[0], STAGE[1], ...cast.map((m): Thing => [W[m.actor], SPOTS[m.spot].x, SPOTS[m.spot].y, 15]), STAGE[2]] });
const isTrue = (n: number): StoryStep => {
  const [move] = moves(n + 1, 1);
  const yes = n % 2 === 0;
  const said = yes ? move : { ...move, spot: SPOT_IDS[(SPOT_IDS.indexOf(move.spot) + 2) % 5] };
  const both = [{ picture: '👍🏾', label: 'Yes' }, { picture: '👎🏾', label: 'No' }];
  return { kind: 'ask', say: [placeDone(said), IS_IT_TRUE], done: [placeDone(move)], scene: onStage([move]), look: 'cards', options: mix(yes ? both : both.reverse()) };
};
const shadows = (n: number, count: number): StoryStep => link(from(['tortoise', 'elephant', 'rabbit', 'butterfly', 'monkey', 'fish', 'crocodile', 'goat', 'spider', 'frog'] as WordId[], n * 3, count).map((id) => ({ a: picture(id), b: { picture: wordOf(id), label: '' } })), JOIN_SHADOWS, SHADOWS_DONE, true);

/** Builds one lesson. Each visit gives other stories and words. */
export function buildStory(game: StoryId, level: Level, visit: number): StoryStep[] {
  const v = visit;
  const at = (...ages: [() => StoryStep[], () => StoryStep[], () => StoryStep[]]) => ages[level]();
  switch (game) {
    case 'time': return lesson(ofLevel(level, v));
    case 'words': return at(
      () => [readWord(SHORT, v * 3, 1), link(from(TOGETHER, v * 3, 3), JOIN_TOGETHER, TOGETHER_DONE), readWord(SHORT, v * 3 + 4, 1), pairs(from(SHORT, v * 3 + 1, 3))],
      () => [readWord([...SHORT, ...MIDDLE], v * 3, 2), wordLink([...SHORT, ...MIDDLE], v * 3 + 3, 3), readPicture(MIDDLE, v * 3, 2), link(from(TOGETHER, v * 3 + 2, 4), JOIN_TOGETHER, TOGETHER_DONE), which(EASY_LINES, v)],
      () => [readPicture(LONG, v * 3, 3), wordLink([...LONG, ...MIDDLE], v * 4, 4), seen(EASY_LINES, v + 2), readWord(LONG, v * 3 + 4, 3), which(HARD_LINES, v)],
    );
    case 'next': return at(
      () => [inScene(CLUES[0][v % 5]), { kind: 'order', ...DAYS[v % 3], start: mixedUp(3) }, inScene(CLUES[0][(v + 2) % 5]), retell(ofLevel(0, v))],
      () => [inScene(CLUES[1][v % 5]), inScene(MAYBE[v % 6]), retell(ofLevel(1, v)), inScene(CLUES[1][(v + 2) % 5]), inScene(MAYBE[(v + 3) % 6])],
      () => [inScene(CLUES[2][v % 5]), retell(ofLevel(2, v)), inScene(CLUES[2][(v + 2) % 5]), inScene(MAYBE[(v + 1) % 6]), retell(ofLevel(1, v + 1))],
    );
    case 'rhyme': return at(
      () => [rhyme(v * 2, 1), beats(v, 0, true), rhyme(v * 2 + 1, 1), beats(v + 1, 0, true)],
      () => [rhyme(v * 2 + 5, 2), beats(v, 6, true), rhymeLink(v * 3, 3), verse(v), beats(v + 2, 6, false)],
      () => [rhymeLink(v * 4 + 2, 4), notRhyme(v), beats(v, 10, false), verse(v + 3), verse(v + 5)],
    );
    case 'feel': return at(
      () => [moment(v, 1), faceWord(v, 1), { kind: 'breathe', times: 2 }, moment(v + 1, 1), help(v)],
      () => [moment(v + 2, 2), mould(v + 1, 3), help(v + 1), { kind: 'breathe', times: 3 }, moment(v, 2, 4)],
      () => [moment(v + 1, 3, 4), faceLink(v, 4), mould(v + 3, 4), help(v + 2), { kind: 'breathe', times: 3 }],
    );
    case 'build': return at(
      () => [finish(v), whoIs(v), finish(v + 2), build(EASY_LINES, v % 2)],
      () => [build(EASY_LINES, v), finish(v + 1), build(EASY_LINES, v + 3), which(EASY_LINES, v + 1), build(EASY_LINES, v + 5)],
      () => [build(HARD_LINES, v), seen(HARD_LINES, v + 1), build(HARD_LINES, v + 3), which(HARD_LINES, v + 4), build(HARD_LINES, v + 5)],
    );
    case 'make': return at(
      () => [{ ...make(v, ['who', 'where', 'find'], 3) }, COVER, title(v % 3)],
      () => [make(v + 1, ['who', 'where', 'find', 'trouble'], 3), COVER, piece(v), title(v)],
      () => [make(v + 2, ['who', 'where', 'find', 'trouble', 'end'], 4), COVER, piece(v + 1), title(v + 4)],
    );
    case 'stage': return at(
      () => [place(v, 2, 1, 2), shadows(v, 3), isTrue(v), place(v + 2, 2, 1, 3)],
      () => [place(v + 1, 3, 1, 4), isTrue(v + 1), shadows(v + 1, 4), place(v + 3, 2, 2, 4), isTrue(v + 2)],
      () => [place(v + 2, 2, 2, 5, 1), isTrue(v + 1), place(v + 4, 3, 3, 5, 1), shadows(v + 2, 4), place(v + 1, 3, 3, 5, 2)],
    );
  }
}

/* ---- what Aunty Ada says ---- */
export const WELCOME = 'Welcome to Storyland! Play a game, and a book will come to your shelf.';
export const FOUND = 'There are books on your shelf. Tap one, and I will read it to you.';
export const FULL_SHELF = 'Your shelf is full of books. You are a real reader!';
export const openSay = (story: Story) => `${story.title}${/[?!]$/.test(story.title) ? '' : '.'}`;
export const MY_BOOK = 'This is the story that you made!';
export const RETELL = 'Tell the story again. Put the pictures in order.';
export const RETOLD = 'You told the whole story!';
export const findWord = (id: WordId) => `Find the word ${id}.`;
export const startsSay = (id: WordId) => `It starts with ${id[0].toUpperCase()}.`;
export const READ_WORD = 'Read the word. Which picture is it?';
export const READ_THIS = 'Read the sentence. Which picture is it?';
export const WHICH_SENTENCE = 'Look at the picture. Which sentence is right?';
export const WHICH_TITLE = 'Look at the picture. What is the title of this book?';
export const JOIN_WORDS = 'Join each picture to its word.';
export const WORDS_DONE = 'You can read!';
export const JOIN_TOGETHER = 'Which things go together? Join them.';
export const TOGETHER_DONE = 'They all have a partner!';
export const rhymeSay = (id: WordId) => `What rhymes with ${id}?`;
export const rhymeDone = (a: WordId, b: WordId) => `${capital(a)}, ${b}. They sound the same at the end!`;
export const NOT_RHYME = 'Which one does not rhyme with the others?';
export const JOIN_RHYMES = 'Join the words that rhyme.';
export const RHYMES_DONE = 'You have good ears! They all rhyme.';
export const WHAT_WORD = 'What is the missing word?';
export const beatsSay = (id: WordId) => `Beat the drum for every part of the word ${id}.`;
export const beatsDone = (id: WordId, n: number) => `${capital(id)}. ${NUMBERS[n]}!`;
export const BEATS_AGAIN = 'Not quite. Say the word slowly, and beat again.';
export const BEATS_READY = 'I have finished';
export const faceSay = (m: Mood) => `Find the ${m} face.`;
export const sameFace = (m: Mood) => `Now make a ${m} face, just like that!`;
export const mouldSay = (m: Mood) => `Make a ${m} face. Choose the eyes and the mouth.`;
export const JOIN_FACES = 'Join each face to its feeling.';
export const FACES_DONE = 'You know how everybody feels!';
export const BREATHE = 'Let us feel calm. Hold the flower and breathe in. Let go and breathe out.';
export const BREATHED = 'Well done. Slow breaths help us when we are angry or scared.';
export const HOLD_LONGER = 'Hold it a little longer.';
export const BUILD = 'Put the words in order.';
export const MAKE = 'Let us make a new story. You choose!';
export const READ_MINE = 'Your book is ready. Turn the pages!';
export const COVER_SAY = 'Every book has a cover. Choose a colour for yours.';
export const COVER_DONE = 'What a beautiful book! It is on your shelf now.';
export const IS_IT_TRUE = 'Is that true?';
export const JOIN_SHADOWS = 'Join each actor to its shadow.';
export const SHADOWS_DONE = 'Every actor has found its shadow!';
export const CURTAIN = 'Everybody is in the right place. Let the play begin!';

export const TAKE_HOME_STORY: Record<StoryId, [string, string, string]> = {
  time: ['Tell someone about the story you heard.', 'Ask someone at home to tell you a story from when they were small.', 'Tell the story to someone, and give it a new ending.'],
  words: ['Find something at home that starts with the same sound as your name.', 'Find three words on a packet or a sign.', 'Write the names of three things in your room.'],
  next: ['Tell someone what you did first today, and what you did next.', 'Stop in the middle of a story, and ask what happens next.', 'Be a detective. Find a clue that shows who was in the kitchen.'],
  rhyme: ['Clap your name. How many claps?', 'Find a word that rhymes with cat.', 'Make your own rhyme about someone at home.'],
  feel: ['Make a happy face and a sad face in the mirror.', 'Ask someone how they feel today.', 'Do one kind thing for someone today.'],
  build: ['Say a sentence about your favourite food.', 'Say a long sentence with your name in it.', 'Write one sentence about today.'],
  make: ['Draw a picture of your story.', 'Tell your new story to someone at bedtime.', 'Make a little book with paper, and draw your story in it.'],
  stage: ['Put a spoon under the table, and then on the table.', 'Hide a toy, and tell someone where it is.', 'Use a torch and your hands to make shadow animals.'],
};

const pageLines = (p: Page) => [p.text, ...(p.tap ? [p.tap.say, p.tap.then] : [])];
const bookLines = (s: Story) => [openSay(s), ...s.pages.flatMap(pageLines), ...(s.moral ? [s.moral] : [])];

/** Every sentence a step can say. */
export function linesOf(s: StoryStep): string[] {
  switch (s.kind) {
    case 'book': return bookLines(s.story);
    case 'retell': return [openSay(s.story), RETELL, RETOLD];
    case 'ask': return [...s.say, ...s.done];
    case 'beats': return [beatsSay(s.word), beatsDone(s.word, s.parts.length), BEATS_AGAIN];
    case 'build': return [BUILD, s.sentence.text];
    case 'mould': return [mouldSay(s.mood), sameFace(s.mood)];
    case 'breathe': return [BREATHE, BREATHED, HOLD_LONGER];
    case 'make': return [MAKE, READ_MINE, ...s.parts.map(({ part }) => PART_SAY[part])];
    case 'cover': return [COVER_SAY, COVER_DONE];
    case 'place': return [CURTAIN, ...s.moves.flatMap((m) => [placeSay(m), placeDone(m)])];
    default: return sharedLines(s);
  }
}

export function allLines(): string[] {
  const lines = new Set<string>([WELCOME, FOUND, FULL_SHELF, MY_BOOK, ...STORIES.flatMap(bookLines), ...Object.values(TAKE_HOME_STORY).flat()]);
  for (const who of WHO) for (const where of WHERE) lines.add(toStory({ who: who.id, where: where.id, find: FIND[0].id })!.pages[1].text);
  for (const who of WHO) lines.add(toStory({ who: who.id, where: 'market', find: FIND[0].id })!.pages[0].text);
  for (const find of FIND) lines.add(toStory({ who: WHO[0].id, where: 'market', find: find.id })!.pages[2].text);
  [...TROUBLE, ...END].forEach((part) => lines.add(part.say));
  for (let visit = 0; visit < 90; visit++) {
    for (const level of [0, 1, 2] as Level[]) {
      for (const { id } of STORY_GAMES) for (const step of buildStory(id, level, visit)) linesOf(step).forEach((said) => lines.add(said));
    }
  }
  return [...lines];
}
