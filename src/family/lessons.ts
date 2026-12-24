// Every game in the app, for telling parents what their child has done.
import { AGES, ROOMS, TAKE_HOME as SCHOOL_HOME } from '../school/content';
import { STALLS, TAKE_HOME as MARKET_HOME } from '../market/content';
import { OLD_GAMES } from '../market/old';
import { FARM_GAMES, TAKE_HOME_FARM } from '../farm/content';
import { SAFARI_GAMES, TAKE_HOME_SAFARI } from '../safari/content';
import { STORY_GAMES, TAKE_HOME_STORY } from '../story/content';
import { STORIES } from '../story/stories';
import { ALL_GAMES, TAKE_HOME_FUN } from '../fun/content';
import type { AgeGroup } from '../shared/plan';
import type { Totals } from '../shared/progress';

export interface Game { title: string; about: string; /** the names its visits are saved under */ ids: string[]; home: string[] }
export interface PlaceGames { name: string; picture: string; learns: string; games: Game[] }

export const PLACES: PlaceGames[] = [
  { name: 'Knowledge Village', picture: '/loader/knowledge.webp', learns: 'Letters, numbers, science and our country',
    games: ROOMS.map((g) => ({ title: g.title, about: g.description, ids: [g.id], home: SCHOOL_HOME[g.id] })) },
  { name: 'Market Square', picture: '/loader/market.webp', learns: 'Counting, money, measuring and food',
    games: [...STALLS, ...OLD_GAMES].map((g) => ({ title: g.title, about: g.description, ids: [g.id], home: MARKET_HOME[g.id] })) },
  { name: 'Green Farm', picture: '/loader/farm.webp', learns: 'How plants grow, planning and sums',
    games: FARM_GAMES.map((g) => ({ title: g.title, about: g.description, ids: [`farm-${g.id}`], home: TAKE_HOME_FARM[g.id] })) },
  { name: 'Safari Land', picture: '/loader/safari.webp', learns: 'Animals, listening and caring for nature',
    games: SAFARI_GAMES.map((g) => ({ title: g.title, about: g.description, ids: [`safari-${g.id}`], home: TAKE_HOME_SAFARI[g.id] })) },
  { name: 'Storyland', picture: '/loader/story.webp', learns: 'Listening, first reading and feelings',
    games: STORY_GAMES.map((g) => ({ title: g.title, about: g.description, ids: [`story-${g.id}`, ...(g.id === 'time' ? STORIES.map((s) => `book-${s.id}`) : [])], home: TAKE_HOME_STORY[g.id] })) },
  { name: 'Fun Park', picture: '/loader/funpark.webp', learns: 'Puzzles, music, drawing and colours',
    games: ALL_GAMES.map((g) => ({ title: g.title, about: g.description, ids: [`fun-${g.id}`], home: TAKE_HOME_FUN[g.id] })) },
];

const AT = new Map(PLACES.flatMap((place) => place.games.flatMap((game) => game.ids.map((id) => [id, { place, game }] as const))));
export const gameAt = (id: string) => AT.get(id);
export const timesPlayed = (game: Game, totals: Totals, ages: readonly AgeGroup[] = [0, 1, 2]) => (
  game.ids.reduce((sum, id) => sum + ages.reduce<number>((all, age) => all + (totals.visits[`${id}-${age}`] ?? 0), 0), 0));
export const ageLabel = (age: AgeGroup) => AGES[age].label;
