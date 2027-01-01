// What parents pay and how long they try first. The website, the dashboard and the server all read it from here.
export const TRIAL_DAYS = 14;
export type PlanId = 'monthly' | 'yearly';
/** In naira. `total` is what is paid each time; `monthly` is what that comes to for one month. */
export const PLANS: Record<PlanId, { name: string; monthly: number; total: number; /** how long one payment lasts */ months: number; every: string }> = {
  monthly: { name: 'Monthly', monthly: 5000, total: 5000, months: 1, every: 'month' },
  yearly: { name: 'Yearly', monthly: 4000, total: 48000, months: 12, every: 'year' },
};
/** The island is open until this time; null while nobody can pay yet, and then it never closes. */
export const isOpen = (until: number | null, now: number) => until === null || until > now;
export const YEARLY_SAVING = PLANS.monthly.total * 12 - PLANS.yearly.total;
export const naira = (n: number) => `₦${n.toLocaleString('en')}`;
/** The address parents write to about their data. Shown on the privacy page once it is filled in. */
export const CONTACT_EMAIL = '';

export const MAX_KIDS = 4;
export const AGE_GROUPS = ['3–4', '5', '6–7'] as const;
export type AgeGroup = 0 | 1 | 2;
