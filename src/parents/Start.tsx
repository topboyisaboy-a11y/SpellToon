import type { Family } from '../shared/api';
import { TRIAL_DAYS } from '../shared/plan';
import Buy from './Buy';
import { daysLeft, longDate } from './paying';

/** After making an account: pay now, or use the free days first. Either way leads to the island. */
export default function Start({ family, onLater }: { family: Family; onLater: () => void }) {
  return (
    <main className="pg-narrow">
      <div className="pg-form start">
        <h1>Choose how to start</h1>
        <p>Your account is ready. Pick a plan now, or play free for {daysLeft(family) || TRIAL_DAYS} days first.</p>
        <Buy family={family} legend="Pick a plan" />
        <p className="start-or"><span>or</span></p>
        <a className="pg-button is-plain" href="/play">Use my {TRIAL_DAYS} free days first</a>
        <p>You are not charged when they end on {longDate(family.trialEnds)}. Then the island closes until you pay. Your child's progress is kept.</p>
        <button type="button" className="pg-link" onClick={onLater}>Go to my page</button>
      </div>
    </main>
  );
}
