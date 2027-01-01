import type { Family } from '../shared/api';

/** Where this tab remembers the payment it went to Paystack for. */
export const PAYING = 'spelltune-paying';
export const cameBack = () => { try { return sessionStorage.getItem(PAYING); } catch { return null; } };
export const forgetPaying = () => { try { sessionStorage.removeItem(PAYING); } catch { /* blocked */ } };

const DAY = 864e5;
export const daysLeft = (family: Family) => Math.max(0, Math.ceil((family.trialEnds - family.now) / DAY));
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const longDate = (at: number) => new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
