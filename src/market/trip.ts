import { dishFor, shoppingList, vegetables } from './content';
import type { ItemId, StallId } from './content';

// Today's shopping trip: which dish it is for, and what is in the basket. Kept on this device.
const KEY = 'spelltune-market';
export interface Trip { number: number; basket: ItemId[] }

export function readTrip(): Trip {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Trip> | null;
    return {
      number: Number.isInteger(saved?.number) && saved!.number! >= 0 ? saved!.number! : 0,
      basket: Array.isArray(saved?.basket) ? saved.basket : [],
    };
  } catch {
    return { number: 0, basket: [] };
  }
}

function save(trip: Trip) {
  try {
    localStorage.setItem(KEY, JSON.stringify(trip));
  } catch {
    /* storage can be blocked; the stalls still work, the basket just starts empty */
  }
}

export function buy(...items: ItemId[]) {
  const trip = readTrip();
  save({ ...trip, basket: [...new Set([...trip.basket, ...items])] });
}

/** The meal is cooked: empty the basket and choose the next dish. */
export const nextTrip = () => save({ number: readTrip().number + 1, basket: [] });

export function today() {
  const { number, basket } = readTrip();
  const dish = dishFor(number);
  const list = shoppingList(dish);
  const have = (items: ItemId[]) => items.every((item) => basket.includes(item));
  // the stall that glows, so that a child who cannot read the list still knows where to go
  const next: StallId = !have(vegetables(dish)) ? 'veg' : !have(dish.shop) ? 'naira' : !have([dish.grain]) ? 'measure' : 'kitchen';
  return { dish, list, basket, full: have(list), next };
}
