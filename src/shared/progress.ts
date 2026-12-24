// A child's progress as plain totals. The device sends what was added since last time and the server adds it on,
// so two devices never overwrite each other.
export interface Totals {
  /** Finished lessons: `${lesson}-${level}` to how many times. */
  visits: Record<string, number>;
  stars: number;
  /** `2026-12-24` to [games finished, quarter minutes played]. */
  days: Record<string, [number, number]>;
}
/** One finished game: lesson, age level and when (ms). */
export type Finish = [lesson: string, level: number, at: number];

export const RECENT = 24;
export const DAYS_KEPT = 70;
export const nothing = (): Totals => ({ visits: {}, stars: 0, days: {} });

const each = (a: Totals, b: Totals, op: (x: number, y: number) => number): Totals => {
  const visits: Totals['visits'] = {};
  for (const key of new Set([...Object.keys(a.visits), ...Object.keys(b.visits)])) {
    const n = op(a.visits[key] ?? 0, b.visits[key] ?? 0);
    if (n > 0) visits[key] = n;
  }
  const days: Totals['days'] = {};
  for (const key of [...new Set([...Object.keys(a.days), ...Object.keys(b.days)])].sort().slice(-DAYS_KEPT)) {
    const [f, q] = [0, 1].map((i) => Math.max(0, op(a.days[key]?.[i] ?? 0, b.days[key]?.[i] ?? 0)));
    if (f || q) days[key] = [f, q];
  }
  return { visits, stars: Math.max(0, op(a.stars, b.stars)), days };
};
export const plus = (a: Totals, b: Totals) => each(a, b, (x, y) => x + y);
export const minus = (a: Totals, b: Totals) => each(a, b, (x, y) => x - y);

export function mergeRecent(a: Finish[], b: Finish[]): Finish[] {
  const seen = new Map([...a, ...b].map((f) => [`${f[0]} ${f[2]}`, f]));
  return [...seen.values()].sort((x, y) => y[2] - x[2]).slice(0, RECENT);
}

const count = (n: unknown, top: number) => (typeof n === 'number' && Number.isFinite(n) ? Math.min(top, Math.max(0, Math.floor(n))) : 0);
const entries = (o: unknown) => (o && typeof o === 'object' ? Object.entries(o as Record<string, unknown>) : []);

/** Keeps only what progress can really look like, whatever was sent or stored. */
export function cleanTotals(raw: unknown): Totals {
  const from = (raw ?? {}) as Partial<Record<keyof Totals, unknown>>;
  const visits: Totals['visits'] = {};
  for (const [key, n] of entries(from.visits).slice(0, 400)) if (/^[a-z][a-z0-9-]{0,40}-[012]$/.test(key) && count(n, 1e4)) visits[key] = count(n, 1e4);
  const days: Totals['days'] = {};
  for (const [key, pair] of entries(from.days).slice(0, 400)) {
    if (!/^20\d\d-[01]\d-[0-3]\d$/.test(key) || !Array.isArray(pair)) continue;
    const day: [number, number] = [count(pair[0], 1000), count(pair[1], 5760)];
    if (day[0] || day[1]) days[key] = day;
  }
  return { visits, stars: count(from.stars, 1e6), days };
}
export function cleanRecent(raw: unknown): Finish[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, RECENT).filter((f): f is Finish => Array.isArray(f) && typeof f[0] === 'string' && /^[a-z][a-z0-9-]{0,40}$/.test(f[0])
    && [0, 1, 2].includes(f[1]) && Number.isFinite(f[2]) && f[2] > 1.7e12 && f[2] < Date.now() + 864e5).map((f) => [f[0], f[1], Math.floor(f[2])]);
}
