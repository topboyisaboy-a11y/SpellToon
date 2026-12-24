import type { Level } from './content';

// How many times each lesson (a class or a market stall) has been finished at each age, kept on this device.
export const VISITS_KEY = 'spelltune-school';
type Visits = Record<string, number>;

export function readVisits(): Visits {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(VISITS_KEY) ?? '{}');
    return saved && typeof saved === 'object' ? (saved as Visits) : {};
  } catch {
    return {};
  }
}

export const visitsTo = (visits: Visits, lesson: string, level: Level) => Number(visits[`${lesson}-${level}`]) || 0;

export function finishVisit(lesson: string, level: Level) {
  const visits = readVisits();
  visits[`${lesson}-${level}`] = visitsTo(visits, lesson, level) + 1;
  try {
    localStorage.setItem(VISITS_KEY, JSON.stringify(visits));
  } catch {
    /* storage can be blocked; the lesson still works, it just starts over next time */
  }
}
