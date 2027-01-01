import { useEffect, useRef, useState } from 'react';
import type { Family } from '../shared/api';
import { PLANS, TRIAL_DAYS, YEARLY_SAVING, naira } from '../shared/plan';
import type { PlanId } from '../shared/plan';
import { send } from '../family/api';
import { PAYING, daysLeft, longDate, plural } from './paying';

/** `back` is the payment the parent just came back from on Paystack's page. */
export default function Payment({ family, onFamily, back }: { family: Family; onFamily: (family: Family) => void; back: string | null }) {
  const { pay, paidUntil, payments, trialEnds, now } = family;
  const left = daysLeft(family);
  const paid = !!paidUntil && paidUntil > now;
  const [plan, setPlan] = useState<PlanId | null>(family.plan);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const top = useRef<HTMLElement>(null);
  useEffect(() => { if (back) top.current?.scrollIntoView(); }, [back]);
  useEffect(() => {
    // the browser's Back button can bring this page back exactly as it was left
    const again = (e: PageTransitionEvent) => { if (e.persisted) location.reload(); };
    addEventListener('pageshow', again);
    return () => removeEventListener('pageshow', again);
  }, []);

  async function pick(next: PlanId) {
    setPlan(next);
    setError('');
    if (pay !== 'off') return; // it is kept when they pay
    const answer = await send<{ family: Family }>('plan', { plan: next });
    if (answer.ok) onFamily(answer.family); else { setPlan(family.plan); setError(answer.error); }
  }
  async function go() {
    if (busy) return;
    if (!plan) return setError('Please pick a plan first.');
    setBusy(true);
    setError('');
    const answer = await send<{ url: string; reference: string }>('pay', { plan });
    if (!answer.ok) { setBusy(false); return setError(answer.error); }
    try { sessionStorage.setItem(PAYING, answer.reference); } catch { /* then the page just opens as usual */ }
    location.assign(answer.url);
  }
  async function look() {
    setBusy(true);
    const answer = await send<{ family: Family }>('me');
    setBusy(false);
    if (answer.ok) { setError(''); onFamily(answer.family); } else setError(answer.error);
  }

  const arrived = payments.find(({ reference }) => reference === back);
  return (
    <section className="dash-block dash-pay" id="payment" ref={top}>
      <h2>Payment</h2>
      {arrived ? <p className="dash-came" role="status"><strong>Thank you. Your {naira(arrived.naira)} has arrived.</strong> SpellTune is paid until {longDate(arrived.until)}.</p>
        : family.waiting ? <div className="dash-note" role="status"><p>Paystack is still waiting for your payment. A bank transfer can take a few minutes. Please do not pay twice.</p><button type="button" className="pg-button is-plain is-small" disabled={busy} onClick={() => void look()}>Check again</button></div>
        : back && <p className="dash-note" role="status">That payment was not finished. You can try again below. If money has left your account, wait a few minutes and open this page again.</p>}
      {paid ? !arrived && <p><strong>SpellTune is paid until {longDate(paidUntil)}.</strong></p> : (
        <>
          {left > 0 && (
            <div className="dash-days" role="img" aria-label={`${TRIAL_DAYS - Math.min(TRIAL_DAYS, left)} of ${TRIAL_DAYS} free days used`}>
              {Array.from({ length: TRIAL_DAYS }, (_, i) => <span key={i} className={i < TRIAL_DAYS - left ? 'is-used' : ''} />)}
            </div>
          )}
          <p><strong>{left ? `${plural(left, 'day')} left of your ${TRIAL_DAYS} free days.` : paidUntil ? `Your payment ended on ${longDate(paidUntil)}.` : `Your ${TRIAL_DAYS} free days are over.`}</strong> {left ? `They end on ${longDate(trialEnds)}.` : ''} {left > 0 && pay !== 'off' && 'If you pay now you still get them all.'}</p>
        </>
      )}
      {pay === 'off' && <p className="dash-note">Payments are not open yet. You will be able to pay on this page when they are. Until then every game stays open, even after your free days.</p>}
      {pay === 'test' && <p className="dash-note">This is a test. No real money is taken. Please do not type a real card.</p>}
      <fieldset className="dash-plans">
        <legend>{pay === 'off' ? 'Which plan would you like after that?' : paid ? 'Add more time' : 'Pick a plan'}</legend>
        {(['yearly', 'monthly'] as const).map((id) => (
          <label key={id}>
            <input type="radio" name="plan" checked={plan === id} onChange={() => void pick(id)} />
            <span><strong>{PLANS[id].name}</strong><b>{naira(PLANS[id].monthly)} a month</b>
              <small>{id === 'yearly' ? `${naira(PLANS.yearly.total)} paid for the whole year. You save ${naira(YEARLY_SAVING)}.` : 'Paid one month at a time.'}</small></span>
          </label>
        ))}
      </fieldset>
      {pay !== 'off' && (
        <div className="dash-buy">
          <button type="button" className="pg-button" disabled={busy} onClick={() => void go()}>{busy ? 'One moment…' : plan ? `Pay ${naira(PLANS[plan].total)} for one ${PLANS[plan].every}` : 'Pay'}</button>
          <p>You pay on a secure page by Paystack. This is one payment: nothing is taken again by itself, and you choose when to pay next.</p>
        </div>
      )}
      <p className={error ? 'pg-error' : ''} role="status">{error || (pay === 'off' && plan ? 'We have noted your choice. You can change it any time, and you have not been charged.' : '')}</p>
      <h3>Your payments</h3>
      {payments.length ? (
        <ul className="dash-paid">
          {payments.map(({ reference, at, plan: bought, naira: sum, from, until }) => (
            <li key={reference}><strong>{naira(sum)}</strong><span>{PLANS[bought].name}, paid on {longDate(at)}</span><span>Covers {longDate(from)} to {longDate(until)}</span><small>Receipt number {reference}</small></li>
          ))}
        </ul>
      ) : <p>None yet.</p>}
    </section>
  );
}
