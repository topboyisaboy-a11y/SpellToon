import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { Overview } from '../shared/admin';
import { send } from '../family/api';
import { Password, TopBar } from '../parents/parts';
import '../parents/page.css';
import '../parents/parents.css';
import './admin.css';
import Families from './Families';
import Games from './Games';
import Month from './Month';

/** /admin: how much Spelltune is played, for the people who run it. Nothing links here. */
export default function Admin() {
  const [data, setData] = useState<Overview | null>(null);
  const [state, setState] = useState<'opening' | 'out' | 'in'>('opening');
  const [error, setError] = useState('');

  const look = useCallback(async () => {
    const answer = await send<Overview>('admin/overview');
    if (answer.ok) { setData(answer); setState('in'); setError(''); }
    else if (answer.status === 401) { setData(null); setState('out'); }
    else { setError(answer.error); setState((now) => (now === 'opening' ? 'out' : now)); }
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- the state changes when the server answers
  useEffect(() => { void look(); }, [look]);

  return (
    <div className="pg pg-parents">
      <TopBar>
        {state === 'in' && <button type="button" className="pg-button is-plain is-small" onClick={() => void send('admin/signout').then(() => { setData(null); setState('out'); })}>Sign out</button>}
      </TopBar>
      {data ? (
        <main className="dash">
          <div className="dash-head">
            <h1>Players</h1>
            <p className="ad-fresh"><span role="status">{error || `Up to date at ${new Date(data.now).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`}</span> <button type="button" className="pg-link" onClick={() => void look()}>Refresh</button></p>
          </div>
          <Month data={data} />
          <Games plays={data.plays} />
          <Families data={data} onOut={() => { setData(null); setState('out'); }} />
        </main>
      ) : state === 'out' ? <SignIn first={error} onIn={look} />
        : <main className="pg-narrow"><p className="pg-form">Opening…</p></main>}
    </div>
  );
}

function SignIn({ first, onIn }: { first: string; onIn: () => Promise<void> }) {
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(first);
  const [missing, setMissing] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const answer = await send('admin/signin', { password });
    if (answer.ok) { await onIn(); return; }
    setBusy(false);
    setMissing(answer.status === 503);
    setError(answer.error);
  }
  return (
    <main className="pg-narrow">
      <form className="pg-form" onSubmit={(e) => void submit(e)}>
        <h1>For the Spelltune team</h1>
        <p>Parents have their own page. <a href="/parents">Sign in there</a>.</p>
        <Password label="Admin password" value={password} onChange={setPassword} />
        <button className="pg-button" disabled={busy}>{busy ? 'Opening…' : 'Open'}</button>
        <p role="alert">{error}</p>
        {missing && (
          <ol className="ad-steps">
            <li>In Cloudflare, open Workers &amp; Pages, then spelltune.</li>
            <li>Open Settings, then Variables and Secrets, and choose Add.</li>
            <li>Pick the type Secret and name it <b>ADMIN_PASSWORD</b>.</li>
            <li>Type a password of 12 characters or more that you use nowhere else, then Deploy.</li>
          </ol>
        )}
      </form>
    </main>
  );
}
