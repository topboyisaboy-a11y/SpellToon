import type { AgeGroup, PlanId } from './plan.ts';
import type { Finish, Totals } from './progress.ts';

export interface KidDetails { name: string; age: AgeGroup }
export interface Kid extends KidDetails { id: string; totals: Totals; recent: Finish[] }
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
  /** The plan the parent would like when payments open. */
  plan: PlanId | null;
  videos: boolean;
  kids: Kid[];
}
