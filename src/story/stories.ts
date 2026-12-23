// The nine picture books of Storyland. Each page is a drawn place with things standing in it.
// After a change, run tools/school-voice.py so that Aunty Ada can read the new lines.
import type { Card } from '../market/goods.ts';

/** A picture, the middle of its feet (from the left and the top, in %), and its width in %.
    "before" things go away when the child taps the page's glowing thing, and "after" things come. */
export type Thing = [name: string, x: number, y: number, width: number, when?: 'before' | 'after'];
export type Place = 'compound' | 'farm' | 'market' | 'kitchen' | 'road' | 'mud' | 'river' | 'sky' | 'forest' | 'night' | 'room' | 'rock' | 'north' | 'sea';
export interface Picture { place: Place; things: Thing[] }
export interface Page extends Picture {
  text: string;
  /** What to tap, which of the things that is, and what happens then. */
  tap?: { say: string; thing: number; then: string };
}
export interface Question { say: string; done: string; options: Card[] }
export interface Story {
  id: string; title: string; color: string; cover: Picture;
  pages: Page[];
  /** What the story teaches, said at the end. */
  moral: string;
  /** The right answer always comes first here. */
  questions: Question[];
  /** The pages that tell the story again, in order. */
  retell: number[];
}

/** A picture in assets/story. Drawings have no ending here. */
export const art = (name: string) => `story/${name.includes('.') ? name : `${name}.svg`}`;
const card = (name: string, label: string): Card => ({ picture: art(name), label });
const ask = (say: string, done: string, ...options: [string, string][]): Question => ({ say, done, options: options.map(([name, label]) => card(name, label)) });

export const STORIES: Story[] = [
  /* ---- ages 3 and 4 ---- */
  {
    id: 'goat', title: 'Where Is Goat?', color: '#58b14c',
    cover: { place: 'compound', things: [['house.webp', 40, 82, 44], ['goat.webp', 72, 90, 34]] },
    pages: [
      { place: 'compound', text: 'Goat is hiding. Where is Goat?', things: [['ife-surprised', 28, 92, 19], ['tobi-calm', 62, 92, 19]] },
      { place: 'compound', text: 'Is Goat behind the tree?', things: [['rooster.webp', 60, 84, 20, 'after'], ['deciduous_tree.webp', 58, 88, 44, 'before'], ['deciduous_tree.webp', 80, 88, 44, 'after'], ['ife-calm', 18, 92, 19]], tap: { say: 'Tap the tree!', thing: 1, then: 'No! That is Rooster.' } },
      { place: 'compound', text: 'Is Goat under the basket?', things: [['cat.webp', 58, 88, 24, 'after'], ['basket.webp', 58, 90, 34, 'before'], ['basket.webp', 84, 90, 28, 'after'], ['tobi-calm', 20, 92, 19]], tap: { say: 'Tap the basket!', thing: 1, then: 'No! That is Cat.' } },
      { place: 'compound', text: 'Is Goat behind the door?', things: [['dog.webp', 56, 90, 27, 'after'], ['door.webp', 56, 90, 36, 'before'], ['door.webp', 82, 90, 34, 'after'], ['ife-calm', 20, 92, 19]], tap: { say: 'Tap the door!', thing: 1, then: 'No! That is Dog.' } },
      { place: 'kitchen', text: 'Listen. Munch, munch, munch! Who is in the pot?', things: [['goat.webp', 56, 84, 34, 'after'], ['pot_of_food.webp', 56, 90, 40, 'before'], ['pot_of_food.webp', 84, 90, 28, 'after'], ['tobi-surprised', 18, 92, 19]], tap: { say: 'Tap the pot!', thing: 1, then: 'Here is Goat! Goat ate all the yam.' } },
    ],
    moral: 'If you look and look, you will find it!',
    questions: [
      ask('Who was behind the tree?', 'Yes, Rooster was behind the tree.', ['rooster.webp', 'Rooster'], ['goat.webp', 'Goat']),
      ask('What did Goat eat?', 'Goat ate all the yam!', ['yam-out', 'Yam'], ['cookie.webp', 'Biscuit'], ['fish.webp', 'Fish']),
    ],
    retell: [0, 1, 4],
  },
  {
    id: 'rain', title: 'Rain, Rain!', color: '#2f9fd6',
    cover: { place: 'mud', things: [['cloud_with_rain.webp', 50, 48, 46], ['tobi-happy-up', 50, 94, 22]] },
    pages: [
      { place: 'compound', text: 'Tobi is playing outside. The sun is hot.', things: [['sun.webp', 80, 30, 18], ['tobi-happy', 34, 92, 20], ['soccer_ball.webp', 56, 92, 12]] },
      { place: 'compound', text: 'A big, dark cloud comes.', things: [['cloud-dark.webp', 62, 42, 46, 'before'], ['thunder.webp', 62, 52, 46, 'after'], ['tobi-calm', 26, 92, 20, 'before'], ['tobi-scared', 26, 92, 20, 'after']], tap: { say: 'Tap the cloud!', thing: 0, then: 'Boom! That is thunder. Rain is coming!' } },
      { place: 'compound', text: 'Quick, Tobi! Bring in the clothes!', things: [['clothes', 66, 72, 54, 'before'], ['basket.webp', 47, 95, 19, 'before'], ['basket.webp', 62, 92, 32, 'after'], ['clothes', 62, 68, 26, 'after'], ['tobi-surprised', 22, 92, 20, 'before'], ['tobi-happy-up', 22, 92, 20, 'after']], tap: { say: 'Tap the clothes!', thing: 0, then: 'Well done, Tobi! The clothes are dry.' } },
      { place: 'mud', text: 'Splash, splash! Tobi and Mummy stand under one umbrella.', things: [['cloud_with_rain.webp', 24, 36, 32], ['mummy-happy', 58, 94, 23], ['tobi-happy', 40, 94, 18], ['umbrella.webp', 50, 60, 46]] },
      { place: 'farm', text: 'The rain stops. Look up at the sky!', things: [['cloud.webp', 58, 44, 44, 'before'], ['rainbow.webp', 58, 60, 56, 'after'], ['sun.webp', 88, 26, 16, 'after'], ['tobi-happy-reach', 22, 92, 20]], tap: { say: 'Tap the cloud!', thing: 0, then: 'A rainbow! Red, yellow, green and blue!' } },
    ],
    moral: 'Rain is good. It gives us water, and it helps our food to grow.',
    questions: [
      ask('What did Tobi bring in from the rain?', 'He brought in the clothes, so they stayed dry.', ['clothes', 'Clothes'], ['drum.webp', 'Drum']),
      ask('What came in the sky after the rain?', 'A rainbow! It comes when sun and rain meet.', ['rainbow.webp', 'Rainbow'], ['kite.webp', 'Kite'], ['moon.webp', 'Moon']),
    ],
    retell: [0, 1, 4],
  },
  {
    id: 'yam', title: 'The Very Big Yam', color: '#c9772c',
    cover: { place: 'farm', things: [['grandpa-surprised', 26, 92, 23], ['yam-out', 64, 96, 42]] },
    pages: [
      { place: 'farm', text: 'Grandpa has a very, very big yam.', things: [['yam-top', 62, 92, 38], ['grandpa-happy', 26, 92, 23]] },
      { place: 'farm', text: 'Grandpa pulls and pulls.', things: [['yam-top', 66, 92, 38], ['grandpa-happy-reach', 38, 92, 23, 'before'], ['grandpa-tired', 38, 92, 23, 'after']], tap: { say: 'Tap the yam!', thing: 0, then: 'The yam does not move!' } },
      { place: 'farm', text: 'Grandma comes to help. They pull and pull.', things: [['yam-top', 74, 92, 36], ['grandma-happy-reach', 28, 92, 23, 'before'], ['grandpa-happy-reach', 48, 92, 23, 'before'], ['grandma-tired', 28, 92, 23, 'after'], ['grandpa-tired', 48, 92, 23, 'after']], tap: { say: 'Tap the yam!', thing: 0, then: 'The yam still does not move!' } },
      { place: 'farm', text: 'Dog comes to help. They pull and pull.', things: [['yam-top', 80, 92, 34, 'before'], ['yam-top', 82, 86, 34, 'after'], ['dog.webp', 14, 92, 22], ['grandma-happy-reach', 35, 92, 23, 'before'], ['grandpa-happy-reach', 54, 92, 23, 'before'], ['grandma-surprised', 35, 92, 23, 'after'], ['grandpa-surprised', 54, 92, 23, 'after']], tap: { say: 'Tap the yam!', thing: 0, then: 'It moved a little! They need one more friend.' } },
      { place: 'farm', text: 'Little Chick comes to help. One, two, three, pull!', things: [['yam-top', 84, 92, 32, 'before'], ['yam-out', 82, 92, 34, 'after'], ['chick.webp', 6, 92, 12], ['dog.webp', 21, 92, 20], ['grandma-happy-up', 40, 92, 22], ['grandpa-happy-up', 59, 92, 22]], tap: { say: 'Tap the yam!', thing: 0, then: 'Pop! Out comes the yam!' } },
    ],
    moral: 'When we all help, big work is easy. Even small friends can help!',
    questions: [
      ask('Who came to help last?', 'Little Chick! Small friends can help too.', ['chick.webp', 'Chick'], ['dog.webp', 'Dog']),
      ask('What was hiding in the soil?', 'A very, very big yam!', ['yam-out', 'Yam'], ['banana.webp', 'Banana'], ['egg.webp', 'Egg']),
    ],
    retell: [0, 2, 4],
  },
  /* ---- age 5 ---- */
  {
    id: 'cap', title: 'Tortoise and the Hot Beans', color: '#e2483c',
    cover: { place: 'kitchen', things: [['pot_of_food.webp', 72, 92, 38], ['tortoise-hot', 34, 94, 38]] },
    pages: [
      { place: 'kitchen', text: 'Tortoise visits his friend Dog. Dog is cooking a big pot of beans.', things: [['tortoise-cap', 22, 92, 28], ['dog.webp', 84, 92, 28], ['pot_of_food.webp', 54, 92, 30]] },
      { place: 'kitchen', text: 'The beans smell so sweet! Tortoise wants to eat them all.', things: [['pot_of_food.webp', 66, 92, 36], ['tortoise-cap', 30, 92, 32]] },
      { place: 'kitchen', text: 'Dog goes out to fetch water. Tortoise looks at the pot.', things: [['pot_of_food.webp', 66, 92, 36], ['tortoise-cap', 32, 92, 32, 'before'], ['tortoise', 32, 92, 32, 'after'], ['cap', 58, 58, 20, 'after']], tap: { say: 'Tap the pot!', thing: 0, then: 'Oh no! Tortoise hides hot beans inside his cap.' } },
      { place: 'kitchen', text: 'Dog comes back. Why is Tortoise jumping up and down?', things: [['tortoise-hot', 36, 92, 32, 'before'], ['tortoise-hot', 36, 78, 32, 'after'], ['fire.webp', 58, 46, 14, 'after'], ['dog.webp', 78, 92, 30], ['bucket.webp', 58, 92, 16]], tap: { say: 'Tap Tortoise!', thing: 0, then: 'Hot, hot, hot! says Tortoise.' } },
      { place: 'kitchen', text: 'Tortoise cannot wait any more. He pulls off his cap!', things: [['tortoise-hot', 32, 92, 32, 'before'], ['tortoise-bean', 32, 92, 32, 'after'], ['cap', 60, 92, 22, 'after'], ['dog.webp', 84, 92, 28]], tap: { say: 'Tap Tortoise!', thing: 0, then: 'The beans fall out, and now everybody can see.' } },
      { place: 'kitchen', text: 'I am sorry, says Tortoise. Dog smiles, and gives him his own plate of beans.', things: [['table', 54, 92, 44], ['pot_of_food.webp', 54, 74, 24], ['tortoise', 22, 92, 30], ['dog.webp', 86, 92, 26]] },
    ],
    moral: 'If you want something, just ask nicely.',
    questions: [
      ask('Where did Tortoise hide the beans?', 'He hid them in his cap, and they were too hot!', ['cap', 'In his cap'], ['basket.webp', 'In a basket'], ['running_shoe.webp', 'In a shoe']),
      ask('What should Tortoise say next time?', 'Yes! Asking nicely is the best way.', ['tortoise', 'Please, may I have some?'], ['tortoise-hot', 'It was not me!']),
    ],
    retell: [0, 2, 4, 5],
  },
  {
    id: 'purse', title: 'Amina Finds a Purse', color: '#f0527d',
    cover: { place: 'market', things: [['amina-happy-up', 36, 94, 26], ['purse.webp', 70, 92, 24]] },
    pages: [
      { place: 'market', text: 'Amina goes to the market with Mummy. It is very busy today.', things: [['mummy-happy', 40, 94, 24], ['amina-happy', 62, 94, 20]] },
      { place: 'market', text: 'Amina sees something on the ground.', things: [['purse.webp', 62, 92, 18], ['amina-calm', 30, 94, 22, 'before'], ['amina-surprised', 30, 94, 22, 'after']], tap: { say: 'Tap it!', thing: 0, then: 'It is a purse, and it is full of money!' } },
      { place: 'market', text: 'She could buy sweets, or a new teddy bear. But whose purse is it?', things: [['amina-calm', 28, 94, 22], ['purse.webp', 50, 92, 15], ['lollipop.webp', 68, 88, 13], ['teddy_bear.webp', 86, 92, 18]] },
      { place: 'market', text: 'Amina hears somebody crying.', things: [['seller-sad', 66, 94, 24], ['bread.webp', 88, 92, 16], ['amina-surprised', 26, 94, 21]], tap: { say: 'Tap the woman!', thing: 0, then: 'My purse is gone! says the bread seller.' } },
      { place: 'market', text: 'Amina runs to her. Is this your purse?', things: [['purse.webp', 48, 78, 16], ['amina-happy-reach', 28, 94, 21], ['seller-surprised', 70, 94, 24, 'before'], ['seller-happy-up', 70, 94, 24, 'after']], tap: { say: 'Tap the purse!', thing: 0, then: 'Yes! Thank you, my dear! says the bread seller.' } },
      { place: 'market', text: 'The bread seller gives Amina a warm loaf. They all share it.', things: [['bread.webp', 50, 94, 20], ['amina-proud', 28, 94, 21], ['seller-happy', 72, 94, 24]] },
    ],
    moral: 'If you find something that is not yours, give it back.',
    questions: [
      ask('Whose purse was it?', "It was the bread seller's purse.", ['seller-calm', 'The bread seller'], ['grandpa-calm', 'Grandpa'], ['tobi-calm', 'Tobi']),
      ask('How did the bread seller feel when she lost her purse?', 'She was sad. Then Amina helped her.', ['face-sad', 'Sad'], ['face-happy', 'Happy'], ['face-tired', 'Tired']),
    ],
    retell: [0, 1, 3, 5],
  },
  {
    id: 'bus', title: 'Little Bus and Big Truck', color: '#f4a62a',
    cover: { place: 'road', things: [['truck', 32, 74, 52], ['danfo', 72, 92, 36]] },
    pages: [
      { place: 'road', text: 'Little Bus is small. Big Truck laughs at him every day.', things: [['truck', 32, 82, 54], ['danfo', 78, 92, 34]] },
      { place: 'mud', text: 'One morning, it rains and rains. The road is full of mud.', things: [['cloud_with_rain.webp', 28, 40, 34], ['cloud_with_rain.webp', 72, 38, 34]] },
      { place: 'mud', text: 'Big Truck drives into the mud.', things: [['truck', 58, 92, 56], ['cloud.webp', 18, 88, 24, 'after'], ['cloud.webp', 8, 74, 16, 'after']], tap: { say: 'Tap Big Truck!', thing: 0, then: 'Vroom, vroom! But he cannot move. He is stuck!' } },
      { place: 'mud', text: 'The children must go to school. Who can pass?', things: [['truck', 74, 80, 44, 'before'], ['danfo', 28, 94, 42, 'before'], ['truck', 30, 80, 44, 'after'], ['danfo', 74, 96, 42, 'after']], tap: { say: 'Tap Little Bus!', thing: 1, then: 'Beep, beep! Little Bus is small, so he can pass.' } },
      { place: 'mud', text: 'Then Little Bus comes back with a rope.', things: [['rope', 48, 86, 30, 'before'], ['truck', 78, 92, 42, 'before'], ['danfo', 22, 92, 34, 'before'], ['rope', 44, 80, 30, 'after'], ['truck', 74, 78, 42, 'after'], ['danfo', 18, 86, 34, 'after'], ['star.webp', 74, 44, 14, 'after']], tap: { say: 'Tap the rope!', thing: 0, then: 'Pull, pull, pull! Out comes Big Truck!' } },
      { place: 'road', text: 'I am sorry I laughed, says Big Truck. You are a strong friend.', things: [['truck', 32, 82, 54], ['danfo', 78, 92, 34], ['red_heart.webp', 62, 48, 13]] },
    ],
    moral: 'Do not laugh at small ones. Small ones can do big things!',
    questions: [
      ask('Why could Big Truck not move?', 'He was stuck in the mud.', ['bg-mud', 'He was in the mud'], ['bed.webp', 'He was asleep'], ['bg-sea', 'He was in the sea']),
      ask('What did Little Bus use to pull Big Truck?', 'He used a strong rope.', ['rope', 'A rope'], ['kite.webp', 'A kite'], ['spoon.webp', 'A spoon']),
    ],
    retell: [0, 2, 4, 5],
  },
  /* ---- ages 6 and 7 ---- */
  {
    id: 'birds', title: 'Tortoise and the Birds', color: '#8a5cd0',
    cover: { place: 'sky', things: [['tortoise-wings', 50, 86, 46], ['parrot.webp', 84, 52, 20], ['weaver.webp', 16, 56, 18]] },
    pages: [
      { place: 'forest', text: 'Long ago, Tortoise had a smooth and shiny shell. He was very proud of it.', things: [['tortoise-smooth', 50, 92, 40]] },
      { place: 'forest', text: 'One day, the birds were going to a big party in the sky. Please take me with you, said Tortoise.', things: [['tortoise', 28, 92, 30], ['parrot.webp', 60, 72, 22], ['weaver.webp', 82, 84, 20], ['owl.webp', 82, 46, 19]] },
      { place: 'forest', text: 'But Tortoise could not fly. The birds were kind, so what did they do?', things: [['tortoise', 40, 92, 34, 'before'], ['tortoise-wings', 40, 92, 38, 'after'], ['parrot.webp', 76, 60, 24], ['weaver.webp', 80, 90, 20]], tap: { say: 'Tap a bird!', thing: 2, then: 'Each bird gave him one feather. Now Tortoise had wings!' } },
      { place: 'sky', text: 'On the way, Tortoise said, today we must all have new names. My new name is All Of You.', things: [['tortoise-wings', 38, 82, 36], ['parrot.webp', 72, 54, 20], ['weaver.webp', 86, 82, 18]] },
      { place: 'sky', text: 'In the sky, there was so much food! Who is it for? asked the birds. It is for all of you, said the sky people.', things: [['table', 52, 92, 54], ['pot_of_food.webp', 40, 76, 22, 'before'], ['cooked_rice.webp', 60, 75, 18, 'before'], ['tortoise-wings', 14, 90, 30, 'before'], ['tortoise-wings', 48, 88, 44, 'after'], ['parrot.webp', 88, 60, 18], ['weaver.webp', 92, 88, 16]], tap: { say: 'Tap the pot!', thing: 1, then: 'That is my name! said Tortoise. And he ate everything.' } },
      { place: 'sky', text: 'The birds were hungry and angry. They wanted their feathers back.', things: [['tortoise-wings', 38, 84, 38, 'before'], ['tortoise-sad', 38, 84, 32, 'after'], ['parrot.webp', 74, 56, 22], ['weaver.webp', 80, 86, 20], ['feather.webp', 60, 60, 12, 'after']], tap: { say: 'Tap the angry bird!', thing: 2, then: 'One by one, every bird took back a feather.' } },
      { place: 'forest', text: 'Tortoise had no wings, so he had to jump. Down, down, down he fell!', things: [['tortoise-fall', 50, 58, 32, 'before'], ['tortoise-cracked', 50, 92, 40, 'after']], tap: { say: 'Tap Tortoise!', thing: 0, then: 'Crack! That is why his shell has lines, even today.' } },
    ],
    moral: 'Share with your friends, and do not trick them.',
    questions: [
      ask('What did each bird give to Tortoise?', 'Each bird gave him one feather.', ['feather.webp', 'A feather'], ['egg.webp', 'An egg'], ['key.webp', 'A key']),
      ask('Why were the birds angry?', 'Tortoise tricked them, and ate all the food.', ['pot_of_food.webp', 'He ate all the food'], ['sleeping_face.webp', 'He fell asleep'], ['musical_notes.webp', 'He sang too loudly']),
      ask('What should Tortoise do next time?', 'Yes! When we share, everybody is happy.', ['cooked_rice.webp', 'Share the food'], ['running_shoe.webp', 'Run away with it'], ['mirror.webp', 'Look in a mirror']),
    ],
    retell: [0, 2, 4, 6],
  },
  {
    id: 'light', title: "Zara's Light", color: '#16a56b',
    cover: { place: 'room', things: [['zara-happy-up', 32, 94, 25], ['lamp-on', 70, 90, 34]] },
    pages: [
      { place: 'room', text: 'Zara loves to read. She reads every night before she sleeps.', things: [['bed.webp', 72, 92, 44], ['zara-happy', 30, 92, 22], ['open_book.webp', 48, 92, 18]] },
      { place: 'room', text: 'But tonight, the light goes off. Now it is too dark to read.', things: [['zara-sad', 34, 92, 22], ['closed_book.webp', 56, 92, 14], ['lamp-off', 78, 92, 22]] },
      { place: 'compound', text: 'Zara has an idea. The sun gives us light in the day. Can we save some for the night?', things: [['sun.webp', 80, 32, 20], ['zara-happy-reach', 36, 92, 22], ['light_bulb.webp', 44, 34, 14]] },
      { place: 'compound', text: 'Grandpa brings a box of old things.', things: [['parts', 60, 92, 32, 'before'], ['parts', 60, 92, 24, 'after'], ['lamp-off', 60, 62, 20, 'after'], ['grandpa-happy', 84, 92, 24], ['zara-surprised', 24, 92, 21]], tap: { say: 'Tap the box!', thing: 0, then: 'A lamp, some wire, and a little panel that drinks sunlight!' } },
      { place: 'compound', text: 'They put it together. Zara presses the button.', things: [['lamp-off', 56, 92, 30], ['zara-calm', 26, 92, 21, 'before'], ['zara-sad', 26, 92, 21, 'after'], ['grandpa-calm', 84, 92, 24]], tap: { say: 'Tap the lamp!', thing: 0, then: 'Nothing! Never mind, says Grandpa. Let us look again.' } },
      { place: 'compound', text: 'Zara looks closely. One wire is in the wrong place, so she moves it. Then she tries again.', things: [['lamp-off', 56, 92, 30, 'before'], ['lamp-on', 56, 92, 34, 'after'], ['zara-calm', 26, 92, 21, 'before'], ['zara-happy-up', 26, 92, 21, 'after'], ['grandpa-proud', 84, 92, 24]], tap: { say: 'Tap the lamp!', thing: 0, then: 'Click! The light comes on!' } },
      { place: 'night', text: 'Now all the children come to read with her. They call her Engineer Zara!', things: [['lamp-on', 50, 90, 24], ['zara-proud', 28, 94, 20], ['musa-happy', 72, 94, 20], ['ife-happy', 90, 94, 19], ['open_book.webp', 50, 98, 16]] },
    ],
    moral: 'If it does not work, look again and try again.',
    questions: [
      ask("What gave Zara's lamp its power?", 'The sun! The little panel saves sunlight for the night.', ['sun.webp', 'The sun'], ['wind.webp', 'The wind'], ['fire.webp', 'Fire']),
      ask('The lamp did not work at first. What did Zara do?', 'She looked again, and she tried again.', ['lamp-on', 'She tried again'], ['bin.webp', 'She threw it away'], ['bed.webp', 'She went to sleep']),
      ask('How did Zara feel at the end?', 'She was proud. She worked hard, and she did it!', ['face-proud', 'Proud'], ['face-angry', 'Angry'], ['face-scared', 'Scared']),
    ],
    retell: [1, 3, 4, 5],
  },
  {
    id: 'journey', title: "Musa's Long Journey", color: '#0e5a9c',
    cover: { place: 'rock', things: [['danfo', 54, 94, 48], ['musa-happy-up', 16, 94, 20]] },
    pages: [
      { place: 'sea', text: 'Musa lives in Lagos, near the sea. Grandma lives in Kano, far away in the north.', things: [['musa-happy', 60, 92, 22], ['backpack.webp', 78, 92, 16]] },
      { place: 'road', text: 'Musa and Daddy wake up very early. It is time to go!', things: [['danfo', 62, 90, 52, 'before'], ['danfo', 74, 90, 52, 'after'], ['cloud.webp', 34, 88, 18, 'after'], ['daddy-happy', 14, 92, 24, 'before'], ['musa-happy', 30, 92, 18, 'before']], tap: { say: 'Tap the bus!', thing: 0, then: 'Beep, beep! Goodbye, Lagos!' } },
      { place: 'river', text: 'They cross a long, long bridge. Under it is the great River Niger.', things: [['danfo', 60, 37, 24], ['canoe.webp', 40, 88, 40], ['fish.webp', 72, 82, 15, 'after'], ['fish.webp', 84, 94, 12, 'after']], tap: { say: 'Tap the canoe!', thing: 1, then: 'The people in the canoes catch fish for the market.' } },
      { place: 'rock', text: 'After Abuja, a giant rock stands beside the road. Musa opens his eyes wide.', things: [['danfo', 74, 96, 36], ['musa-surprised', 20, 94, 21, 'before'], ['musa-happy-up', 20, 94, 21, 'after']], tap: { say: 'Tap Musa!', thing: 1, then: 'It is Zuma Rock! Some people say that it has a face.' } },
      { place: 'north', text: 'Now the land is dry, and the wind is full of dust. This wind is called harmattan.', things: [['wind.webp', 74, 56, 30], ['musa-calm', 32, 92, 21], ['coat.webp', 56, 92, 18, 'before'], ['coat.webp', 32, 84, 19, 'after']], tap: { say: 'Tap the coat!', thing: 2, then: 'Musa puts on his coat to keep warm.' } },
      { place: 'north', text: 'At last, they are in Kano! Somebody is waiting at the door.', things: [['door.webp', 66, 92, 36, 'before'], ['grandma-happy-up', 66, 92, 25, 'after'], ['musa-happy-up', 30, 92, 20]], tap: { say: 'Tap the door!', thing: 0, then: 'Musa! How tall you are! says Grandma.' } },
      { place: 'night', text: 'That night, Musa tells Grandma about everything he saw.', things: [['grandma-happy', 60, 94, 24], ['musa-proud', 38, 94, 20]] },
    ],
    moral: 'Nigeria is big and beautiful, and there is so much to see!',
    questions: [
      ask('Which river did Musa cross?', 'The River Niger! It is the longest river in Nigeria.', ['bg-river', 'River Niger'], ['bathtub.webp', 'The bath'], ['bg-sky', 'The clouds']),
      ask('Why did Musa put on his coat?', 'Harmattan wind is dry and dusty, and the mornings are cold.', ['wind.webp', 'The wind was cold'], ['rain.webp', 'It was raining'], ['sun.webp', 'The sun was hot']),
      ask('Who was waiting in Kano?', 'Grandma was waiting for him!', ['grandma-calm', 'Grandma'], ['zara-calm', 'Zara'], ['seller-calm', 'The bread seller']),
    ],
    retell: [0, 2, 3, 5],
  },
];
