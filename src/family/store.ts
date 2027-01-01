// Whose turn it is to play on this device, and what they have done. The device always works on its own;
// when a parent is signed in, what is new is also sent to their account.
import { create } from 'zustand';
import type { Family, KidDetails } from '../shared/api';
import { isOpen } from '../shared/plan';
import { cleanRecent, cleanTotals, mergeRecent, minus, nothing, plus } from '../shared/progress';
import type { Finish, Totals } from '../shared/progress';
import { STARS_KEY, readStars } from '../components/stars';
import { VISITS_KEY, readVisits } from '../school/progress';
import { useGameSettings } from '../settings/gameSettings';
import { send } from './api';
import { countGame, countQuarter, sendCount } from './count';

const FAMILY = 'spelltune-family'; // the children of the parent signed in here
const NOW = 'spelltune-kid'; // the child who is playing
const DEVICE = 'spelltune-device';
const COUNT = 'spelltune-parcels'; // the number of the last parcel sent from here
const DAYS = 'spelltune-days';
const LATEST = 'spelltune-recent';
const SENT = 'spelltune-sent'; // the totals the account already has
const PARCEL = 'spelltune-parcel'; // on its way to the account
const SETTINGS = 'spelltune-game-settings';
export const TRIP_KEY = 'spelltune-trip'; // today's trip; see src/trip
/** What belongs to one child and is put away when another child plays. Drawings and stories stay on this device. */
const OWN = [VISITS_KEY, STARS_KEY, DAYS, LATEST, SENT, PARCEL, SETTINGS, TRIP_KEY, 'spelltune-gallery', 'spelltune-my-story', 'spelltune-market'];
const shelf = (kid: string) => `spelltune-shelf-${kid}`;

export interface Player extends KidDetails { id: string }
export interface Home { kids: Player[]; videos: boolean; /** when the island closes, as the account last said; see isOpen. Kept here so that it also counts without internet */ until?: number | null }
interface Parcel { seq: number; added: Totals; after: Totals }

function read<T>(key: string): T | null {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null; } catch { return null; }
}
function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage can be blocked; playing still works */ }
}
const drop = (key: string) => { try { localStorage.removeItem(key); } catch { /* as above */ } };
const text = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };

/** The family signed in on this device, or null. */
export const useHome = create<{ home: Home | null; player: string | null; /** goes up when progress from the account has come in */ synced: number }>(() => ({ home: read<Home>(FAMILY), player: text(NOW), synced: 0 }));
const known = (id: string | null) => useHome.getState().home?.kids.find((kid) => kid.id === id) ?? null;
export const usePlayer = () => useHome(({ home, player }) => home?.kids.find((kid) => kid.id === player) ?? null);

/** True once anyone has played or signed in here, so we can open the island instead of the parents' page. */
export function playedHere() {
  return !!text(FAMILY) || !!text(VISITS_KEY) || !!text(STARS_KEY) || !!text(DAYS);
}

/** True when someone is signed in here and their free days or paid time are not over. */
export function mayEnter() {
  const { home } = useHome.getState();
  return !!home && isOpen(home.until ?? null, Date.now());
}

const totals = (): Totals => cleanTotals({ visits: readVisits(), stars: readStars(), days: read(DAYS) });
export const readRecent = () => cleanRecent(read(LATEST));

export const dayKey = (at = new Date()) => `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}`;
function addToday(finished: number, quarters: number) {
  const days = cleanTotals({ days: read(DAYS) }).days;
  const [f, q] = days[dayKey()] ?? [0, 0];
  write(DAYS, plus({ ...nothing(), days }, { ...nothing(), days: { [dayKey()]: [finished, quarters] } }).days);
  return [f + finished, q + quarters];
}

/** Called when a lesson is finished. */
export function noteFinish(lesson: string, level: number) {
  addToday(1, 0);
  countGame(lesson, level);
  write(LATEST, mergeRecent(readRecent(), [[lesson, level, Date.now()]] satisfies Finish[]));
  syncSoon();
}

/** Counts quarter minutes while the child is really here: the page is showing and was touched in the last minute. */
export function countTime() {
  let touched = Date.now();
  const touch = () => { touched = Date.now(); };
  const away = () => { if (document.visibilityState === 'hidden') { void sync(); void sendCount(); } };
  const timer = window.setInterval(() => {
    if (document.visibilityState === 'visible' && Date.now() - touched < 60e3) { addToday(0, 1); countQuarter(); }
  }, 15e3);
  addEventListener('pointerdown', touch);
  addEventListener('keydown', touch);
  document.addEventListener('visibilitychange', away);
  return () => {
    window.clearInterval(timer);
    removeEventListener('pointerdown', touch);
    removeEventListener('keydown', touch);
    document.removeEventListener('visibilitychange', away);
  };
}

function device() {
  const id = text(DEVICE)?.match(/^"([a-z0-9]{8,32})"$/)?.[1] ?? [...crypto.getRandomValues(new Uint8Array(12))].map((b) => (b % 36).toString(36)).join('');
  write(DEVICE, id);
  return id;
}

let timer = 0;
export function syncSoon() {
  window.clearTimeout(timer);
  timer = window.setTimeout(() => { void sync(); void sendCount(); }, 1500);
}

let busy: Promise<void> | null = null;
/** Sends what is new to the account and brings back what was done on other devices. */
export function sync(): Promise<void> {
  busy ??= deliver().finally(() => { busy = null; });
  return busy;
}
async function deliver() {
  const kid = useHome.getState().player;
  if (!known(kid)) return;
  let parcel = read<Parcel>(PARCEL);
  if (!parcel) {
    const after = totals();
    // every parcel has a higher number than the last, so one that is sent twice is only added once
    const seq = Math.max(Date.now(), (Number(read(COUNT)) || 0) + 1);
    write(COUNT, seq);
    parcel = { seq, added: minus(after, cleanTotals(read(SENT))), after };
    write(PARCEL, parcel);
  }
  const answer = await send<{ totals: Totals; recent: Finish[]; openUntil: number | null }>('progress', { kid, device: device(), seq: parcel.seq, added: parcel.added, recent: readRecent() });
  if (useHome.getState().player !== kid) return; // someone else is playing now; it is sent again next time
  if (!answer.ok) {
    if (answer.status === 401) setHome(null);
    return;
  }
  const { home } = useHome.getState();
  if (home && home.until !== answer.openUntil) setHome({ ...home, until: answer.openUntil });
  const all = cleanTotals(answer.totals);
  const mine = plus(all, minus(totals(), cleanTotals(parcel.after))); // with anything done while it travelled
  write(VISITS_KEY, mine.visits);
  write(STARS_KEY, mine.stars);
  write(DAYS, mine.days);
  write(LATEST, mergeRecent(cleanRecent(answer.recent), readRecent()));
  write(SENT, all);
  drop(PARCEL);
  useHome.setState({ synced: useHome.getState().synced + 1 });
}

function setHome(home: Home | null) {
  if (home) write(FAMILY, home); else drop(FAMILY);
  useHome.setState({ home });
}

function putAway(kid: string) {
  write(shelf(kid), { age: known(kid)?.age, ...Object.fromEntries(OWN.map((key) => [key, text(key)])) });
  OWN.forEach(drop);
}

/** Changes who is playing: puts away what belongs to the last child and brings out this one's. */
export function choosePlayer(id: string) {
  const kid = known(id);
  if (!kid) return;
  const before = text(NOW);
  if (before !== id) {
    // whatever was played before anyone was chosen belongs to the first child who is
    if (before) putAway(before);
    const kept = read<Record<string, string | null> & { age?: number }>(shelf(id));
    if (kept) for (const key of OWN) if (typeof kept[key] === 'string') { try { localStorage.setItem(key, kept[key]); } catch { /* blocked */ } }
    drop(shelf(id));
    try { localStorage.setItem(NOW, id); } catch { /* blocked */ }
    if (kept?.[SETTINGS] && kept.age === kid.age) void useGameSettings.persist.rehydrate();
    else setAge(kid);
  }
  useHome.setState({ player: id });
}
const setAge = (kid: Player) => useGameSettings.getState().setDifficulty((['beginner', 'growing', 'challenge'] as const)[kid.age]);

/** Takes in what the account says after signing in or changing something. */
export function takeFamily(family: Family) {
  const before = known(text(NOW));
  const kids = family.kids.map(({ id, name, age }) => ({ id, name, age }));
  setHome({ kids, videos: family.videos, until: family.openUntil });
  const same = kids.find((kid) => kid.id === text(NOW));
  if (same) {
    if (before && before.age !== same.age) setAge(same);
    useHome.setState({ player: same.id });
  } else if (kids[0]) choosePlayer(kids[0].id);
}

/** Clears a child who was taken out of the account from this device too. */
export function forgetKid(id: string) {
  drop(shelf(id));
  if (text(NOW) !== id) return;
  OWN.forEach(drop);
  drop(NOW);
  useHome.setState({ player: null });
}

/** Signing out leaves the games on this device as they are; the account keeps everything it was sent. */
export function forgetFamily() {
  setHome(null);
}
