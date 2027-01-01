import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import { AGE_GROUPS } from '../shared/plan';
import { Wordmark } from '../brand/Logo';
import type { AgeGroup } from '../shared/plan';

export function TopBar({ children }: { children?: ReactNode }) {
  return <header className="pg-top"><a className="pg-brand" href="/welcome"><Wordmark /></a><nav>{children}</nav></header>;
}

export function Field({ label, hint, ...input }: { label: string; hint?: string } & React.ComponentProps<'input'>) {
  const id = useId();
  return (
    <div className="pg-field">
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-describedby={hint ? `${id}-hint` : undefined} {...input} />
      {hint && <small id={`${id}-hint`}>{hint}</small>}
    </div>
  );
}

export function Password({ label = 'Password', isNew, value, onChange }: { label?: string; isNew?: boolean; value: string; onChange: (value: string) => void }) {
  const [shown, setShown] = useState(false);
  const id = useId();
  return (
    <div className="pg-field">
      <label htmlFor={id}>{label}</label>
      <span className="pg-password">
        <input id={id} type={shown ? 'text' : 'password'} required minLength={isNew ? 8 : undefined} maxLength={200} autoComplete={isNew ? 'new-password' : 'current-password'}
          aria-describedby={isNew ? `${id}-hint` : undefined} value={value} onChange={(e) => onChange(e.target.value)} />
        <button type="button" aria-pressed={shown} onClick={() => setShown(!shown)}>{shown ? 'Hide' : 'Show'}<span className="pg-hidden"> the password</span></button>
      </span>
      {isNew && <small id={`${id}-hint`}>At least 8 characters.</small>}
    </div>
  );
}

export interface KidDraft { name: string; age: AgeGroup | null }
export function KidFields({ kid, onChange, legend }: { kid: KidDraft; onChange: (kid: KidDraft) => void; legend?: string }) {
  const name = useId();
  return (
    <fieldset className="pg-kid">
      {legend && <legend>{legend}</legend>}
      <Field label="Name" hint="A nickname is fine." required maxLength={20} autoComplete="off" value={kid.name} onChange={(e) => onChange({ ...kid, name: e.target.value })} />
      <fieldset className="pg-ages">
        <legend>Age</legend>
        {AGE_GROUPS.map((label, age) => (
          <label key={label}><input type="radio" name={name} required checked={kid.age === age} onChange={() => onChange({ ...kid, age: age as AgeGroup })} /><span>{label}</span></label>
        ))}
      </fieldset>
    </fieldset>
  );
}

/** The recovery code is the only way back in after a forgotten password, so it gets the whole page. */
export function CodeCard({ code, onDone, again }: { code: string; onDone: () => void; again?: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <main className="pg-narrow">
      <div className="pg-form">
        <h1>{again ? 'Your new recovery code' : 'You are in. Keep this code safe'}</h1>
        <p>If you ever forget your password, this code is the only way to get back in. Write it down or take a screenshot. We cannot show it again.</p>
        <output className="pg-code">{code}</output>
        <button type="button" className="pg-button is-plain" onClick={() => { navigator.clipboard?.writeText(code).then(() => setCopied(true), () => setCopied(false)); }}>{copied ? 'Copied' : 'Copy the code'}</button>
        <button type="button" className="pg-button" onClick={onDone}>I have kept it safe</button>
      </div>
    </main>
  );
}
