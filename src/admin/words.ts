import type { DayLine } from '../shared/admin';

export const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;
/** The date in Nigeria. */
export const dayIn = (at: number) => new Date(at + 3600e3).toISOString().slice(0, 10);
export const sayDay = (day: string, long = false) => new Date(`${day}T12:00:00`).toLocaleDateString('en-GB', long ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'short' });
export const sayTime = (minutes: number) => (minutes < 60 ? plural(minutes, 'minute') : `${plural(Math.floor(minutes / 60), 'hour')}${minutes % 60 ? ` ${plural(minutes % 60, 'minute')}` : ''}`);
export const MEASURES = {
  players: { button: 'Players', title: 'Players each day', say: (n: number) => plural(n, 'player') },
  games: { button: 'Games', title: 'Games finished each day', say: (n: number) => `${plural(n, 'game')} finished` },
  minutes: { button: 'Time', title: 'Minutes played each day', say: sayTime },
  joined: { button: 'Sign-ups', title: 'New families each day', say: (n: number) => `${plural(n, 'new family', 'new families')}` },
} as const satisfies Record<string, { button: string; title: string; say: (n: number) => string }>;
export type Measure = keyof typeof MEASURES;
export const total = (days: DayLine[], what: keyof Omit<DayLine, 'day'>) => days.reduce((sum, day) => sum + day[what], 0);
