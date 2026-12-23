// What the market sells, and small helpers shared by the stalls.
export type ItemId = keyof typeof ITEMS;
export const ITEMS = {
  tomatoes: 'tomatoes', peppers: 'peppers', onions: 'onions', leaves: 'green leaves', fish: 'fish',
  'palm-oil': 'palm oil', 'groundnut-oil': 'groundnut oil',
  rice: 'rice', beans: 'beans', garri: 'garri',
  bananas: 'bananas', coconut: 'coconut', 'puff-puff': 'puff-puff', 'chin-chin': 'chin chin', 'meat-pie': 'meat pie',
  yam: 'yam', ginger: 'ginger',
};

export interface Card { picture: string; label: string }

export function shuffle<T>(items: T[]): T[] {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** Card places in a mixed order, never already right. */
export function mixedUp(count: number): number[] {
  const order = shuffle(Array.from({ length: count }, (_, i) => i));
  return order.every((n, i) => n === i) ? order.reverse() : order;
}

export const capital = (text: string) => text[0].toUpperCase() + text.slice(1);
