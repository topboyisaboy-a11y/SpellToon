import { Suspense, lazy, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-800.css';
import '../components/IslandLoader.css';
import './door.css';
import { StackedLogo } from '../brand/Logo';
import type { Family } from '../shared/api';
import { TRIAL_DAYS, isOpen } from '../shared/plan';
import { send } from '../family/api';
import { forgetFamily, takeFamily, useHome } from '../family/store';

const Island = lazy(() => import('../App.tsx'));
type State = 'asking' | 'open' | 'new' | 'over' | 'offline';

/** Stands in front of the island when this device has no account, or its time has run out. */
export default function Door() {
  const [state, setState] = useState<State>(() => (useHome.getState().home ? 'asking' : 'new'));
  const [paidBefore, setPaidBefore] = useState(false);

  useEffect(() => {
    if (state !== 'asking') return;
    let gone = false;
    // the parent may have paid on another device
    void send<{ family: Family }>('me').then((answer) => {
      if (gone) return;
      if (answer.ok) {
        takeFamily(answer.family);
        setPaidBefore(!!answer.family.paidUntil);
        setState(isOpen(answer.family.openUntil, answer.family.now) ? 'open' : 'over');
      } else if (answer.status === 401) { forgetFamily(); setState('new'); } else setState('offline');
    });
    return () => { gone = true; };
  }, [state]);

  if (state === 'open') return <Suspense fallback={null}><Island /></Suspense>;
  return (
    <div className="op door">
      <picture className="op-art is-in">
        <source media="(max-aspect-ratio: 4/5)" srcSet="/opening/tall.webp" />
        <img src="/opening/wide.webp" alt="" />
      </picture>
      <main>
        <div className="door-logo"><StackedLogo /></div>
        {state === 'asking' ? <Card title="Opening the island…" />
          : state === 'new' ? (
            <Card title="Ask a grown-up to open the island" text={`Parents make an account first. The first ${TRIAL_DAYS} days are free, with no card.`}>
              <a className="door-go" href="/parents?start">Make an account</a>
              <a className="door-also" href="/parents">I already have an account</a>
            </Card>
          ) : state === 'over' ? (
            <Card title="Ask a grown-up to open the island again" text={`${paidBefore ? 'The time you paid for' : `Your ${TRIAL_DAYS} free days`} ended. All the stars and stamps are safe.`}>
              <a className="door-go" href="/parents#payment">Open the parents' page</a>
            </Card>
          ) : (
            <Card title="We need the internet for a moment" text="We could not check your plan. Connect to the internet and try again.">
              <button type="button" className="door-go" onClick={() => setState('asking')}>Try again</button>
            </Card>
          )}
      </main>
    </div>
  );
}

function Card({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return <div className="door-card" aria-live="polite"><h1>{title}</h1>{text && <p>{text}</p>}{children}</div>;
}
