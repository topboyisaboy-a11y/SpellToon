import { useEffect, useState } from 'react';
import type { Family } from '../shared/api';
import { send } from '../family/api';
import { forgetFamily, sync, takeFamily, useHome } from '../family/store';
import Dashboard from './Dashboard';
import Forms from './Forms';
import type { Which } from './Forms';
import Gate from './Gate';
import { CodeCard, TopBar } from './parts';
import { cameBack, forgetPaying } from './paying';
import './page.css';
import './parents.css';

/** /parents: sign up or sign in, then the dashboard. */
export default function Parents() {
  const signedIn = useHome((s) => !!s.home);
  // a phone that is already signed in may be in a child's hands
  // someone who just came back from paying has already shown they are a grown-up
  const [back] = useState(cameBack);
  const [open, setOpen] = useState(!signedIn || !!back);
  const [which, setWhich] = useState<Which>(() => (location.search.includes('start') ? 'signup' : 'signin'));
  const [family, setFamily] = useState<Family | null>(null);
  const [code, setCode] = useState<{ code: string; again: boolean } | null>(null);
  const [offline, setOffline] = useState('');
  const [tries, setTries] = useState(0);

  useEffect(() => {
    if (!back) return;
    forgetPaying();
    history.replaceState(null, '', '/parents');
  }, [back]);

  useEffect(() => {
    if (!open || !signedIn || family) return;
    let gone = false;
    // first hand over what was just played, so the page is up to date
    void sync().then(() => send<{ family: Family }>('me')).then((answer) => {
      if (gone) return;
      if (answer.ok) { takeFamily(answer.family); setFamily(answer.family); }
      else if (answer.status === 401) { forgetFamily(); setWhich('signin'); }
      else setOffline(answer.error);
    });
    return () => { gone = true; };
  }, [open, signedIn, family, tries]);

  function take(next: Family) {
    takeFamily(next);
    setFamily(next);
  }

  let page;
  if (!open) page = <Gate onOpen={() => setOpen(true)} />;
  else if (code) page = <CodeCard code={code.code} again={code.again} onDone={() => setCode(null)} />;
  else if (!signedIn) page = <Forms which={which} onWhich={setWhich} onSigned={(signed) => {
    if (signed.code) setCode({ code: signed.code, again: which === 'reset' });
    history.replaceState(null, '', '/parents');
    takeFamily(signed.family);
    // progress already made on this device goes in before the page opens
    void sync().then(() => send<{ family: Family }>('me')).then((answer) => take(answer.ok ? answer.family : signed.family));
  }} />;
  else if (family) page = <Dashboard back={back} family={family} onFamily={take} onCode={(next) => setCode({ code: next, again: true })} onOut={() => { forgetFamily(); setFamily(null); setWhich('signin'); }} />;
  else page = (
    <main className="pg-narrow">
      <div className="pg-form" aria-live="polite">
        <p>{offline || 'Opening your page…'}</p>
        {offline && <button type="button" className="pg-button" onClick={() => { setOffline(''); setTries(tries + 1); }}>Try again</button>}
      </div>
    </main>
  );
  return (
    <div className="pg pg-parents">
      <TopBar><a className="pg-button is-small" href="/play">Open the island</a></TopBar>
      {page}
    </div>
  );
}
