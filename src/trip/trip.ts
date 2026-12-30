// Today's trip: three games in three places, chosen for the child, so there is always a good place to start
// and a good place to stop. Every day has a new one. A missed day costs nothing, and all games stay open.
import { create } from 'zustand';
import { gameAt } from '../family/lessons';
import { countGame } from '../family/count';
import { TRIP_KEY, dayKey, useHome } from '../family/store';
import type { Level } from '../school/content';
import { AGES } from '../school/content';
import { finishVisit, readVisits, visitsTo } from '../school/progress';
import { useGameSettings } from '../settings/gameSettings';
import { stampsWon } from './stamps';

/** A lesson, as its visits are saved. A trip has one from each row, always in this order. */
const WORDS = ['abc', 'story-time', 'story-words', 'story-rhyme', 'story-next', 'story-make', 'story-build'];
const NUMBERS = ['numbers', 'naira', 'veg', 'measure', 'farm-tree', 'farm-pull', 'safari-pool', 'fun-hop', 'balloons', 'breakfast', 'snacks'];
const WORLD = ['science', 'world', 'kitchen', 'cloth', 'farm-plant', 'farm-ripe', 'farm-inside', 'farm-grow', 'farm-animals', 'safari-sounds', 'safari-who',
  'safari-tracks', 'safari-nature', 'safari-torch', 'safari-families', 'safari-clean', 'story-feel', 'foods', 'plates', 'origins', 'fishing', 'clothes'];
const PLAY = ['fun-colour', 'fun-jigsaw', 'fun-rhythm', 'fun-draw', 'fun-memory', 'fun-mix', 'fun-shapes', 'fun-goal', 'fun-trace', 'fun-stop', 'fun-seeds', 'pairs', 'list', 'farm-goat', 'story-stage', 'chef', 'party'];
export const ROWS = [WORDS, NUMBERS, WORLD, PLAY];
/** Letters and numbers have the most to learn, so they come round more often than the rest. */
const OFTEN: Record<string, number> = { abc: 4, numbers: 3, 'story-time': 2, world: 2, science: 2 };

export interface Trip { day: string; /** counts days, so that the last game is about the world one day and just for fun the next */ turn: number; stops: string[]; done: string[] }

let unsaved: Trip | null = null; // storage can be blocked; then the trip lasts until the page closes
function read(): Trip | null {
  try {
    const saved = JSON.parse(localStorage.getItem(TRIP_KEY) ?? 'null') as Trip | null;
    return saved && Array.isArray(saved.stops) && saved.stops.length === 3 && saved.stops.every(gameAt) && Array.isArray(saved.done) ? saved : null;
  } catch { return unsaved; }
}
function write(saved: Trip) {
  try { localStorage.setItem(TRIP_KEY, JSON.stringify(saved)); } catch { unsaved = saved; }
}
const levelNow = (): Level => Math.max(0, AGES.findIndex((age) => age.difficulty === useGameSettings.getState().difficulty)) as Level;

/** The games this child has played least, none from the last trip, and in different places when there is one. */
function choose(turn: number, before: string[], level: Level) {
  const visits = readVisits();
  const rows = [WORDS, NUMBERS, turn % 2 ? PLAY : WORLD];
  const stops: string[] = [];
  // each row takes its turn to choose first, or letters would always keep the school for themselves
  for (const at of [0, 1, 2].map((i) => (i + turn) % 3)) {
    const taken = stops.map((id) => gameAt(id)?.place);
    const fresh = rows[at].filter((id) => !before.includes(id));
    const elsewhere = fresh.filter((id) => !taken.includes(gameAt(id)?.place));
    const open = elsewhere.length ? elsewhere : fresh;
    const played = (id: string) => (visitsTo(visits, id, level) + 1) / (OFTEN[id] ?? 1);
    stops[at] = open.reduce((best, id) => (played(id) < played(best) ? id : best));
  }
  return stops;
}

function today(): Trip {
  const saved = read();
  const day = dayKey();
  if (saved?.day === day) return saved;
  // a trip that was not started waits for the child; it is not swapped for another
  const turn = saved ? saved.turn + (saved.done.length ? 1 : 0) : 0;
  const stops = saved && !saved.done.length ? saved.stops : choose(turn, saved?.stops ?? [], levelNow());
  const next = { day, turn, stops, done: [] };
  write(next);
  return next;
}

export const useTrip = create<{ trip: Trip; stamps: number }>(() => ({ trip: today(), stamps: stampsWon(readVisits()) }));
/** Looks again: it may be a new day, another child, or news from another device. */
export const lookAgain = () => useTrip.setState({ trip: today(), stamps: stampsWon(readVisits()) });
useHome.subscribe(lookAgain);

/** Notes a finished lesson. Any way of playing it counts, not only from the trip. Says what comes next, if it was a stop. */
export function finishStop(id: string, level: Level): 'stamp' | { next: string } | null {
  const trip = today();
  // a book from the shelf is the same game as story time
  const stop = trip.stops.find((other) => gameAt(other)?.game === gameAt(id)?.game);
  if (!stop || trip.done.includes(stop)) return null;
  const done = [...trip.done, stop];
  const next = trip.stops.find((other) => !done.includes(other));
  if (!next) {
    finishVisit('trip', level);
    countGame('trip', level);
  }
  write({ ...trip, done });
  lookAgain();
  return next ? { next } : 'stamp';
}

export const nextStop = (trip: Trip) => trip.stops.find((id) => !trip.done.includes(id));
