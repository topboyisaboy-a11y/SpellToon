import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Family } from '../shared/api';
import { MAX_KIDS, TRIAL_DAYS } from '../shared/plan';
import { keyFor, send } from '../family/api';
import { Field, KidFields, Password } from './parts';
import type { KidDraft } from './parts';

export type Which = 'signup' | 'signin' | 'reset';
interface Signed { family: Family; code?: string }

/** Sign up, sign in, or get back in with the recovery code. */
export default function Forms({ which, onWhich, onSigned, wish }: { /** they came to pay */ wish: boolean; which: Which; onWhich: (which: Which) => void; onSigned: (signed: Signed) => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [kids, setKids] = useState<KidDraft[]>([{ name: '', age: null }]);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const key = await keyFor(email, password);
      const answer = await send<Signed>(which, which === 'signup' ? { name, email, phone, key, kids, agreed } : which === 'signin' ? { email, key } : { email, key, code });
      if (answer.ok) onSigned(answer);
      else setError(answer.error);
    } catch {
      setError('This browser is too old to keep your password safe. Please try a newer one.');
    }
    setBusy(false);
  }
  const to = (next: Which) => () => { setError(''); setPassword(''); onWhich(next); };

  const mail = <Field label="Email" type="email" required maxLength={200} autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} />;
  const problem = <p className="pg-error" role="alert">{error}</p>;
  if (which !== 'signup') {
    return (
      <main className="pg-narrow">
        <form className="pg-form" onSubmit={submit}>
          <h1>{which === 'signin' ? 'Sign in' : 'Choose a new password'}</h1>
          {which === 'reset' && <p>Use the recovery code you were given when you signed up.</p>}
          {mail}
          {which === 'reset' && <Field label="Recovery code" required autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="XXXX-XXXX-XXXX-XXXX" value={code} onChange={(e) => setCode(e.target.value)} />}
          <Password key={which} label={which === 'signin' ? 'Password' : 'New password'} isNew={which === 'reset'} value={password} onChange={setPassword} />
          {problem}
          <button className="pg-button" disabled={busy}>{busy ? 'One moment…' : which === 'signin' ? 'Sign in' : 'Save and sign in'}</button>
          {which === 'signin' ? (
            <>
              <button type="button" className="pg-link" onClick={to('reset')}>I forgot my password</button>
              <button type="button" className="pg-link" onClick={to('signup')}>New here? Start {TRIAL_DAYS} days free</button>
            </>
          ) : <button type="button" className="pg-link" onClick={to('signin')}>Back to sign in</button>}
        </form>
      </main>
    );
  }
  return (
    <main className="pg-narrow">
      <form className="pg-form" onSubmit={submit}>
        <h1>{wish ? 'Make your account' : `Start ${TRIAL_DAYS} days free`}</h1>
        <p>{wish ? `It takes about a minute. After this you can pay, or use your ${TRIAL_DAYS} free days first.` : 'No card needed. It takes about a minute.'}</p>
        <fieldset className="pg-set">
          <legend>About you</legend>
          <Field label="Your name" required maxLength={60} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          {mail}
          <Field label="Phone number (if you like)" type="tel" maxLength={24} autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Password isNew value={password} onChange={setPassword} />
        </fieldset>
        <fieldset className="pg-set">
          <legend>{kids.length > 1 ? 'Your children' : 'Your child'}</legend>
          {kids.map((kid, i) => (
            <div key={i} className="pg-one-kid">
              <KidFields kid={kid} legend={kids.length > 1 ? `Child ${i + 1}` : undefined} onChange={(next) => setKids(kids.map((k, at) => (at === i ? next : k)))} />
              {i > 0 && <button type="button" className="pg-link" onClick={() => setKids(kids.filter((_, at) => at !== i))}>Take out child {i + 1}</button>}
            </div>
          ))}
          {kids.length < MAX_KIDS && <button type="button" className="pg-button is-plain is-small" onClick={() => setKids([...kids, { name: '', age: null }])}>Add another child</button>}
        </fieldset>
        <label className="pg-agree"><input type="checkbox" required checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
          <span>I am the parent or guardian, and I agree that SpellTune keeps my child's name, age group and progress. <a href="/privacy" target="_blank">What we keep, and why</a></span></label>
        {problem}
        <button className="pg-button" disabled={busy}>{busy ? 'One moment…' : wish ? 'Make my account' : `Start ${TRIAL_DAYS} days free`}</button>
        <button type="button" className="pg-link" onClick={to('signin')}>I already have an account</button>
      </form>
    </main>
  );
}
