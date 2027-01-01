import { useEffect, useRef, useState } from 'react';
import type { Family } from '../shared/api';
import { PLANS, TRIAL_DAYS, isOpen, naira } from '../shared/plan';
import { send } from '../family/api';
import Buy from './Buy';
import { daysLeft, longDate, plural } from './paying';

/** `back` is the payment the parent just came back from on Paystack's page. */
export default function Payment({ family, onFamily, back }: { family: Family; onFamily: (family: Family) => void; back: string | null }) {
  const { pay, paidUntil, payments, trialEnds, now } = family;
  const left = daysLeft(family);
  const paid = !!paidUntil && paidUntil > now;
  const shut = !isOpen(family.openUntil, now);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const top = useRef<HTMLElement>(null);
  useEffect(() => { if (back || location.hash === '#payment') top.current?.scrollIntoView(); }, [back]);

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
      {arrived ? <div className="dash-came" role="status"><p><strong>Thank you. Your {naira(arrived.naira)} has arrived.</strong> SpellTune is paid until {longDate(arrived.until)}.</p><a className="pg-button" href="/play">Open the island</a></div>
        : family.waiting ? <div className="dash-note" role="status"><p>Paystack is still waiting for your payment. A bank transfer can take a few minutes. Please do not pay twice.</p><button type="button" className="pg-button is-plain is-small" disabled={busy} onClick={() => void look()}>Check again</button><p className="pg-error" role="alert">{error}</p></div>
        : back && <p className="dash-note" role="status">That payment was not finished. You can try again below. If money has left your account, wait a few minutes and open this page again.</p>}
      {paid ? !arrived && <p><strong>SpellTune is paid until {longDate(paidUntil)}.</strong></p> : (
        <>
          {left > 0 && (
            <div className="dash-days" role="img" aria-label={`${TRIAL_DAYS - Math.min(TRIAL_DAYS, left)} of ${TRIAL_DAYS} free days used`}>
              {Array.from({ length: TRIAL_DAYS }, (_, i) => <span key={i} className={i < TRIAL_DAYS - left ? 'is-used' : ''} />)}
            </div>
          )}
          <p><strong>{left ? `${plural(left, 'day')} left of your ${TRIAL_DAYS} free days.` : paidUntil ? `Your payment ended on ${longDate(paidUntil)}.` : `Your ${TRIAL_DAYS} free days are over.`}</strong> {left ? `They end on ${longDate(trialEnds)}.` : ''} {left > 0 && pay !== 'off' && 'If you pay now you still get them all.'}{shut && "The island opens again when you pay. Your child's stars and progress are kept."}</p>
        </>
      )}
      {pay === 'off' && <p className="dash-note">Payments are not open yet. You will be able to pay on this page when they are. Until then every game stays open, even after your free days.</p>}
      <Buy family={family} onFamily={onFamily} legend={pay === 'off' ? 'Which plan would you like after that?' : paid ? 'Add more time' : 'Pick a plan'} />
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
