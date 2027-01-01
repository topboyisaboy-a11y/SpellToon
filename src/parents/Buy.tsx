import { useEffect, useState } from 'react';
import type { Family } from '../shared/api';
import { PLANS, YEARLY_SAVING, naira } from '../shared/plan';
import type { PlanId } from '../shared/plan';
import { send } from '../family/api';
import { PAYING } from './paying';

/** The two plans and the button that goes to Paystack. Without `onFamily` it only offers to pay. */
export default function Buy({ family, legend, onFamily }: { family: Family; legend: string; onFamily?: (family: Family) => void }) {
  const { pay } = family;
  const [plan, setPlan] = useState<PlanId | null>(family.plan);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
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
    if (answer.ok) onFamily?.(answer.family); else { setPlan(family.plan); setError(answer.error); }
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
  return (
    <>
      {pay === 'test' && <p className="dash-note">This is a test. No real money is taken. Please do not type a real card.</p>}
      <fieldset className="dash-plans">
        <legend>{legend}</legend>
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
    </>
  );
}
