// Counts playing on this device for the owner's page: how many devices opened the island today, which games were finished
// and for how long. It says nothing about who played, and it is not linked to an account.
import { send } from './api';

const WAITING = 'spelltune-count';
const OPENED = 'spelltune-opened';
interface Count { opened: boolean; fresh: boolean; visits: Record<string, number>; quarters: number }

const none = (): Count => ({ opened: false, fresh: false, visits: {}, quarters: 0 });
function read(): Count {
  try { return { ...none(), ...(JSON.parse(localStorage.getItem(WAITING) ?? '{}') as Partial<Count>) }; } catch { return none(); }
}
function write(count: Count) {
  try { localStorage.setItem(WAITING, JSON.stringify(count)); } catch { /* storage can be blocked; then this device is not counted */ }
}

let busy = false;
/** Sends what is waiting. Without internet it waits for next time. */
export async function sendCount() {
  const sent = read();
  if (busy || (!sent.opened && !sent.quarters && !Object.keys(sent.visits).length)) return;
  busy = true;
  const answer = await send('count', sent);
  busy = false;
  if (!answer.ok) return;
  const now = read(); // something may have been played while it travelled
  const visits = Object.fromEntries(Object.entries(now.visits).map(([key, n]) => [key, n - (sent.visits[key] ?? 0)] as const).filter(([, n]) => n > 0));
  write({ opened: now.opened && !sent.opened, fresh: now.fresh && !sent.fresh, visits, quarters: Math.max(0, now.quarters - sent.quarters) });
}

/** The island was opened. Counted once a day. */
export function countOpening() {
  const today = new Date().toDateString();
  try {
    const before = localStorage.getItem(OPENED);
    if (before !== today) {
      localStorage.setItem(OPENED, today);
      write({ ...read(), opened: true, fresh: !before });
    }
  } catch { return; }
  void sendCount();
}
export function countGame(lesson: string, level: number) {
  const count = read();
  const key = `${lesson}-${level}`;
  write({ ...count, visits: { ...count.visits, [key]: (count.visits[key] ?? 0) + 1 } });
}
export function countQuarter() {
  const count = read();
  write({ ...count, quarters: count.quarters + 1 });
}
