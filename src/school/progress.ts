import type { Level, RoomId } from './content';

// How many times each class has been finished at each age, kept on this device.
const KEY = 'spelltune-school';
type Visits = Record<string, number>;

export function readVisits(): Visits {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return saved && typeof saved === 'object' ? (saved as Visits) : {};
  } catch {
    return {};
  }
}

export const visitsTo = (visits: Visits, room: RoomId, level: Level) => Number(visits[`${room}-${level}`]) || 0;

export function finishVisit(room: RoomId, level: Level) {
  const visits = readVisits();
  visits[`${room}-${level}`] = visitsTo(visits, room, level) + 1;
  try {
    localStorage.setItem(KEY, JSON.stringify(visits));
  } catch {
    /* storage can be blocked; the lesson still works, it just starts over next time */
  }
}
