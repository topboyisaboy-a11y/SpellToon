import type { AgeGroup, PlanId } from './plan.ts';
import type { Finish, Totals } from './progress.ts';

export interface KidDetails { name: string; age: AgeGroup }
export interface Kid extends KidDetails { id: string; totals: Totals; recent: Finish[] }
/** One payment that came in. It opens the time from `from` until `until`. All times are in ms. */
export interface Payment { reference: string; at: number; plan: PlanId; naira: number; from: number; until: number; /** made with Paystack's test key: no real money */ test: boolean }
/** What the server tells the dashboard about a signed-in parent. */
export interface Family {
  name: string;
  email: string;
  phone: string;
  /** ms */
  created: number;
  trialEnds: number;
  /** The server's clock, so a phone with the wrong date still counts the days right. */
  now: number;
  /** The plan the parent picked last. */
  plan: PlanId | null;
  /** Whether parents can pay: the server has no Paystack key, a test key or a real one. */
  pay: 'off' | 'test' | 'on';
  paidUntil: number | null;
  /** When the island closes; see isOpen. */
  openUntil: number | null;
  /** Newest first. */
  payments: Payment[];
  /** Paystack is still waiting for the money, as with a bank transfer. */
  waiting: boolean;
  videos: boolean;
  kids: Kid[];
}
