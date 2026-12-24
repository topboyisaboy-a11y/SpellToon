import { dayKey } from '../family/store';
import type { Totals } from '../shared/progress';

export interface Day { key: string; short: string; long: string; games: number; minutes: number }
export function lastWeek(totals: Totals, now: number): Day[] {
  return Array.from({ length: 7 }, (_, i) => {
    const at = new Date(now);
    at.setDate(at.getDate() - 6 + i);
    const [games, quarters] = totals.days[dayKey(at)] ?? [0, 0];
    return { key: dayKey(at), short: i === 6 ? 'Today' : at.toLocaleDateString('en-GB', { weekday: 'short' }), long: i === 6 ? 'Today' : at.toLocaleDateString('en-GB', { weekday: 'long' }), games, minutes: Math.ceil(quarters / 4) };
  });
}
