// What parents pay and how long they try first. The website, the dashboard and the server all read it from here.
export const TRIAL_DAYS = 14;
export type PlanId = 'monthly' | 'yearly';
/** In naira. `total` is what is paid each time; `monthly` is what that comes to for one month. */
export const PLANS: Record<PlanId, { name: string; monthly: number; total: number; every: string }> = {
  monthly: { name: 'Monthly', monthly: 5000, total: 5000, every: 'month' },
  yearly: { name: 'Yearly', monthly: 4000, total: 48000, every: 'year' },
};
export const YEARLY_SAVING = PLANS.monthly.total * 12 - PLANS.yearly.total;
export const naira = (n: number) => `₦${n.toLocaleString('en')}`;
/** Set to true once a payment company is connected; until then nobody is asked to pay and nothing is locked. */
export const PAYMENTS_OPEN = false;
/** The address parents write to about their data. Shown on the privacy page once it is filled in. */
export const CONTACT_EMAIL = '';

export const MAX_KIDS = 4;
export const AGE_GROUPS = ['3–4', '5', '6–7'] as const;
export type AgeGroup = 0 | 1 | 2;
