// What the owner's page at /admin is told. Children's names are left out on purpose: the privacy page promises it.
import type { AgeGroup, PlanId } from './plan.ts';

export interface KidLine { age: AgeGroup; games: number; trips: number; /** the last day they played, `2026-12-30` */ last: string | null }
export interface FamilyLine { id: string; name: string; email: string; phone: string; created: number; trialEnds: number; plan: PlanId | null; /** ms, and whether it was paid with Paystack's test key */ paidUntil: number | null; test: boolean; kids: KidLine[] }
export interface DayLine { day: string; players: number; fresh: number; games: number; minutes: number; joined: number }
export interface Overview {
  now: number;
  /** The first day that was counted. */
  began: string;
  /** The last 30 days, oldest first. */
  days: DayLine[];
  /** Finished games in those days: lesson, age level and how many times. */
  plays: [lesson: string, level: AgeGroup, times: number][];
  families: { total: number; kids: number; active: number; quiet: number; ending: number; over: number; paid: number; monthly: number; yearly: number };
}
export const SHOWS = ['all', 'active', 'quiet', 'ending', 'over', 'paid'] as const;
export type Show = (typeof SHOWS)[number];
export const PAGE = 50;
/** Free days that end within this many days are "ending soon". */
export const SOON = 3;
