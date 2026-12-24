// The real photos of Picture Puzzle. They are the ones from the school and Safari Land, with the same facts.
import { ANIMALS, photo } from '../safari/content.ts';
import type { AnimalId } from '../safari/content.ts';

const animal = (id: AnimalId) => ({ file: photo(id), fact: ANIMALS[id].fact });
const all = <K extends string>(list: Record<K, { file: string; fact: string }>) => list;
export const PHOTOS = all({
  danfo: { file: 'school/danfo.jpg', fact: 'This is a danfo. It is a yellow bus that carries people around Lagos.' },
  market: { file: 'school/market.jpg', fact: 'This is a market. We buy tomatoes and peppers here.' },
  jollof: { file: 'school/jollof.jpg', fact: 'This is jollof rice. It is red because of tomatoes and peppers.' },
  abuja: { file: 'school/abuja.jpg', fact: 'This gate says, you are welcome. It is in Abuja, the capital city of Nigeria.' },
  lagos: { file: 'school/lagos.jpg', fact: 'This is Lagos, the biggest city in Nigeria. It has water all around.' },
  durbar: { file: 'school/durbar.jpg', fact: 'This is the Durbar festival in Kano. People wear their finest clothes.' },
  elephant: animal('elephant'),
  monkey: animal('monkey'),
  turtle: animal('turtle'),
  lion: animal('lion'),
  parrot: animal('parrot'),
  hippo: animal('hippo'),
});
export type PhotoId = keyof typeof PHOTOS;
