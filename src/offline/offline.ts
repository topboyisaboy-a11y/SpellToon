// Keeping SpellTune on the phone. worker.js opens the app without internet and keeps each file the first time it is used;
// here are the two ways to keep more: pictures, fetched quietly on Wi-Fi, and everything, when a parent asks for it.
import { create } from 'zustand';

const STORE = 'spelltune'; // the same name as in worker.js
const LIST = '/offline.json';
const ASKED = 'spelltune-offline'; // a parent asked to keep everything here
const AT_ONCE = 6;

interface List { build: string; core: string[]; files: Record<string, [print: string, size: number]> }
type State = 'looking' | 'cannot' | 'some' | 'saving' | 'all';
export const useSaved = create<{ state: State; /** bytes */ have: number; whole: number; error: string }>(() => ({ state: 'looking', have: 0, whole: 0, error: '' }));

export const canSave = 'serviceWorker' in navigator && 'caches' in window && import.meta.env.PROD;
const asked = () => { try { return localStorage.getItem(ASKED) === 'yes'; } catch { return false; } };
function ask(yes: boolean) {
  try { if (yes) localStorage.setItem(ASKED, 'yes'); else localStorage.removeItem(ASKED); } catch { /* then new games wait until they are played */ }
}

let helper: Promise<unknown> | null = null;
/** Starts the helper, which keeps what is needed to open the island. */
function start() {
  helper ??= navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then(() => navigator.serviceWorker.ready).catch((error: unknown) => { helper = null; throw error; });
  return helper;
}
async function readList(): Promise<List> {
  const kept = await (await caches.open(STORE)).match(LIST);
  const response = kept ?? await fetch(LIST);
  return await response.json() as List;
}
async function missing(list: List) {
  const store = await caches.open(STORE);
  const kept = new Set((await store.keys()).map(({ url }) => { const { pathname, search } = new URL(url); return decodeURIComponent(pathname) + search; }));
  return Object.entries(list.files).filter(([path, [print]]) => !kept.has(`${path}?${print}`));
}
const size = (files: [string, [string, number]][]) => files.reduce((sum, [, [, bytes]]) => sum + bytes, 0);

/** Fetches files a few at a time. Stops when told to, or at the first one that does not come. */
async function keep(files: [string, [string, number]][], stop: AbortSignal, onFile: (bytes: number) => void) {
  const store = await caches.open(STORE);
  const queue = [...files];
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let file = queue.shift(); file && !stop.aborted; file = queue.shift()) {
      const [path, [print, bytes]] = file;
      const response = await fetch(path, { signal: stop });
      if (!response.ok || (path !== '/' && (response.headers.get('content-type') ?? '').includes('text/html'))) throw new Error(path);
      await store.put(`${path}?${print}`, response);
      onFile(bytes);
    }
  }));
}

/** Sees how much is already kept here. */
export async function lookSaved() {
  if (!canSave) { useSaved.setState({ state: 'cannot' }); return; }
  if (useSaved.getState().state === 'saving') return;
  try {
    const list = await readList();
    const left = await missing(list);
    const whole = size(Object.entries(list.files));
    useSaved.setState({ state: left.length ? 'some' : 'all', whole, have: whole - size(left) });
  } catch { useSaved.setState({ state: 'cannot' }); }
}

let stopper: AbortController | null = null;
export async function saveAll() {
  if (stopper) return;
  const mine = new AbortController();
  stopper = mine;
  useSaved.setState({ state: 'saving', error: '' });
  try {
    await start();
    void navigator.storage?.persist?.(); // asks the phone not to clear it when space runs low
    const list = await readList();
    const left = await missing(list);
    const whole = size(Object.entries(list.files));
    useSaved.setState({ whole, have: whole - size(left) });
    await keep(left, mine.signal, (bytes) => useSaved.setState(({ have }) => ({ have: have + bytes })));
    ask(true);
  } catch (error) {
    if (!mine.signal.aborted) {
      mine.abort();
      const full = error instanceof DOMException && error.name === 'QuotaExceededError';
      useSaved.setState({ error: full ? 'There is not enough space on this device. Free some space, then try again.' : 'The internet stopped. What came through is kept, so you can carry on from here.' });
    }
  }
  stopper = null;
  useSaved.setState({ state: 'some' });
  await lookSaved();
}
export const stopSaving = () => stopper?.abort();

/** Clears the games again. What is needed to open the island stays. */
export async function removeSaved() {
  ask(false);
  const store = await caches.open(STORE);
  const list = await readList();
  const stay = new Set([LIST, '/offline-before.json', ...list.core.map((path) => `${path}?${list.files[path][0]}`)]);
  await Promise.all((await store.keys()).map((request) => { const { pathname, search } = new URL(request.url); return stay.has(decodeURIComponent(pathname) + search) || store.delete(request); }));
  await lookSaved();
}

/** Called on the island. Data that costs money is only used for what a child opens. */
export async function keepQuietly() {
  if (!canSave) return;
  try {
    await start();
    const line = (navigator as { connection?: { saveData?: boolean; type?: string } }).connection;
    if (line?.saveData || line?.type === 'cellular' || !navigator.onLine) return;
    const left = await missing(await readList());
    // pictures and places first, so every game can be played; the voice only when a parent asked for everything
    const wanted = asked() ? left : left.filter(([path]) => !path.endsWith('.mp3'));
    await keep(wanted, new AbortController().signal, () => {});
  } catch { /* next time */ }
}
