import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import type { Family, Kid } from '../shared/api';
import { AGE_GROUPS, MAX_KIDS, isOpen } from '../shared/plan';
import type { AgeGroup } from '../shared/plan';
import { keyFor, send } from '../family/api';
import { KID_COLOURS } from '../family/colours';
import { PLACES, ageLabel, gameAt, timesPlayed } from '../family/lessons';
import { choosePlayer, forgetKid } from '../family/store';
import { vars } from '../farm/touch';
import { STAMPS, stampsWon } from '../trip/stamps';
import Offline from './Offline';
import { Field, KidFields, Password } from './parts';
import type { KidDraft } from './parts';
import Payment from './Payment';
import { daysLeft, longDate, plural } from './paying';
import Week from './Week';
import { lastWeek } from './week-days';

const DAY = 864e5;
function when(at: number, now: number) {
  const days = Math.round((new Date(now).setHours(0, 0, 0, 0) - new Date(at).setHours(0, 0, 0, 0)) / DAY);
  return days <= 0 ? 'Today' : days === 1 ? 'Yesterday' : days < 7 ? `${days} days ago` : new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
}

interface Props { family: Family; onFamily: (family: Family) => void; onCode: (code: string) => void; onOut: () => void; /** the payment they just came back from */ back: string | null }

export default function Dashboard(props: Props) {
  const { family } = props;
  const [picked, setPicked] = useState(family.kids[0]?.id ?? '');
  const at = Math.max(0, family.kids.findIndex((kid) => kid.id === picked));
  const kid = family.kids[at];
  const [adding, setAdding] = useState(false);
  const open = isOpen(family.openUntil, family.now);
  return (
    <main className="dash">
      <div className="dash-head">
        <h1>Hello, {family.name.split(' ')[0]}</h1>
        <a className="dash-trial" href="#payment"><TrialLine family={family} /></a>
      </div>
      {!open && <Payment {...props} />}
      <div className="dash-kids" role="group" aria-label="Your children">
        {family.kids.map((k, i) => (
          <button type="button" key={k.id} aria-pressed={k === kid && !adding} style={vars({ '--color': KID_COLOURS[i] })} onClick={() => { setPicked(k.id); setAdding(false); }}>
            <span aria-hidden="true">{k.name[0].toUpperCase()}</span>{k.name}
          </button>
        ))}
        {family.kids.length < MAX_KIDS && <button type="button" className="is-add" aria-pressed={adding || !kid} onClick={() => setAdding(true)}>Add a child</button>}
      </div>
      {adding || !kid ? <AddKid {...props} onDone={(id) => { setAdding(false); if (id) setPicked(id); }} />
        : <Progress key={kid.id} kid={kid} now={family.now} open={open} />}
      <Offline />
      {open && <Payment {...props} />}
      <Settings {...props} />
    </main>
  );
}

function TrialLine({ family }: { family: Family }) {
  const left = daysLeft(family);
  if (family.paidUntil && family.paidUntil > family.now) return <>Paid until {longDate(family.paidUntil)}</>;
  return left ? <>{plural(left, 'free day')} left</> : <>Your free days are over</>;
}

/* ---- progress ---- */
function Progress({ kid, now, open }: { kid: Kid; now: number; open: boolean }) {
  const { totals, recent } = kid;
  const days = lastWeek(totals, now);
  const minutes = days.reduce((sum, day) => sum + day.minutes, 0);
  const games = days.reduce((sum, day) => sum + day.games, 0);
  const finished = recent.map(([id, level, at]) => ({ spot: gameAt(id), level: level as AgeGroup, at })).filter((r) => r.spot);
  // ideas from the last three different games
  const ideas = [...new Map(finished.map((r) => [r.spot!.game, r])).values()].slice(0, 3);
  const stamps = stampsWon(totals.visits);
  const newest = STAMPS[(stamps - 1) % STAMPS.length];
  const started = totals.stars > 0 || recent.length > 0 || Object.keys(totals.visits).length > 0 || Object.keys(totals.days).length > 0;
  if (!started) {
    return (
      <section className="dash-block is-empty">
        <h2>{kid.name} has not played yet</h2>
        <p>{open ? `Open the island on this phone and let ${kid.name} choose a place. What they finish shows up here.` : 'What they finish shows up here.'}</p>
        {open && <a className="pg-button" href="/play" onClick={() => choosePlayer(kid.id)}>Open the island for {kid.name}</a>}
      </section>
    );
  }
  return (
    <>
      <section className="dash-block dash-week">
        <div>
          <h2>{minutes || games ? `${kid.name} played for ${plural(minutes, 'minute')} this week and finished ${plural(games, 'game')}` : `${kid.name} has not played in the last seven days`}</h2>
          <p>{plural(totals.stars, 'star')} collected so far. Playing at age {ageLabel(kid.age)}.</p>
          {open && <a className="pg-link" href="/play" onClick={() => choosePlayer(kid.id)}>Open the island for {kid.name}</a>}
        </div>
        <Week days={days} />
      </section>
      {newest && (
        <section className="dash-block">
          <h2>{kid.name} has finished {plural(stamps, 'trip')}</h2>
          <p>A trip is three games in a day. Each one wins a stamp from somewhere in Nigeria.</p>
          <ul className="dash-stamps">
            {STAMPS.slice(0, stamps).map((stamp) => <li key={stamp.id}><img src={`/assets/stamps/${stamp.id}.svg`} alt="" width="84" height="84" loading="lazy" />{stamp.name}</li>)}
          </ul>
          <p><strong>Ask {kid.name} about {newest.name}.</strong> The newest stamp says: “{newest.say}”</p>
        </section>
      )}
      <section className="dash-block">
        <h2>What {kid.name} has played</h2>
        <p>Open a place to see each game.</p>
        <div className="dash-places">
          {PLACES.map((place) => {
            const done = place.games.filter((game) => timesPlayed(game, totals) > 0).length;
            return (
              <details key={place.name}>
                <summary>
                  <img src={place.picture} alt="" width="72" height="72" loading="lazy" />
                  <span className="dash-place"><strong>{place.name}</strong><small>{place.learns}</small></span>
                  <span className="dash-count">{done} of {place.games.length} games</span>
                  <span className="dash-meter" aria-hidden="true"><span style={{ width: `${(done / place.games.length) * 100}%` }} /></span>
                </summary>
                <ul>
                  {place.games.map((game) => {
                    const ages = ([0, 1, 2] as const).filter((age) => timesPlayed(game, totals, [age]) > 0);
                    return (
                      <li key={game.title} className={ages.length ? 'is-done' : ''}>
                        <span><strong>{game.title}</strong> {game.about}</span>
                        <span>{ages.length ? `${plural(timesPlayed(game, totals), 'time')}, at age ${ages.map(ageLabel).join(' and ')}` : 'Not yet'}</span>
                      </li>
                    );
                  })}
                </ul>
              </details>
            );
          })}
        </div>
      </section>
      {finished.length > 0 && (
        <div className="dash-pair">
          <section className="dash-block">
            <h2>Finished lately</h2>
            <ul className="dash-list">
              {finished.slice(0, 6).map(({ spot, level, at }) => (
                <li key={`${spot!.game.title}${at}`}><span><strong>{spot!.game.title}</strong> {spot!.place.name}, age {ageLabel(level)}</span><span>{when(at, now)}</span></li>
              ))}
            </ul>
          </section>
          <section className="dash-block is-home-ideas">
            <h2>Try this at home</h2>
            <ul className="dash-list">
              {ideas.map(({ spot, level }) => <li key={spot!.game.title}><span><strong>{spot!.game.home[level]}</strong> After {spot!.game.title}</span></li>)}
            </ul>
          </section>
        </div>
      )}
    </>
  );
}

function AddKid({ onFamily, onDone }: Props & { onDone: (id?: string) => void }) {
  const [draft, setDraft] = useState<KidDraft>({ name: '', age: null });
  return (
    <section className="dash-block">
      <h2>Add a child</h2>
      <Form button="Add" save={() => send<{ family: Family }>('kid-add', draft)} onSaved={({ family }) => { onFamily(family); onDone(family.kids.at(-1)?.id); }}>
        <KidFields kid={draft} onChange={setDraft} />
      </Form>
    </section>
  );
}

/* ---- settings ---- */
type Answer<T> = ({ ok: true } & T) | { ok: false; error: string };
function Form<T>({ button, save, onSaved, children, danger, said = 'Saved.' }: { button: string; save: () => Promise<Answer<T>>; onSaved: (answer: T) => void; children: ReactNode; danger?: boolean; said?: string }) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ bad: boolean; text: string } | null>(null);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const answer = await save();
    setBusy(false);
    setNote(answer.ok ? { bad: false, text: said } : { bad: true, text: answer.error });
    if (answer.ok) onSaved(answer);
  }
  return (
    <form className="dash-form" onSubmit={submit}>
      {children}
      <p className={note?.bad ? 'pg-error' : 'pg-good'} role="status">{note?.text}</p>
      <button className={`pg-button is-small${danger ? ' is-danger' : ''}`} disabled={busy}>{busy ? 'One moment…' : button}</button>
    </form>
  );
}
type WithFamily = { family: Family };

function Settings({ family, onFamily, onCode, onOut }: Props) {
  const [name, setName] = useState(family.name);
  const [phone, setPhone] = useState(family.phone);
  const [now, setNow] = useState('');
  const [next, setNext] = useState('');
  const [forCode, setForCode] = useState('');
  const [forEnd, setForEnd] = useState('');
  const take = (answer: WithFamily) => onFamily(answer.family);
  return (
    <section className="dash-block dash-settings">
      <h2>Settings</h2>
      <details>
        <summary>Your details</summary>
        <Form button="Save" save={() => send<WithFamily>('profile', { name, phone })} onSaved={take}>
          <p>You sign in with {family.email}.</p>
          <Field label="Your name" required maxLength={60} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          <Field label="Phone number (if you like)" type="tel" maxLength={24} autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </Form>
      </details>
      {family.kids.map((kid) => <EditKid key={kid.id} kid={kid} onFamily={onFamily} />)}
      <details>
        <summary>Little Cinema</summary>
        <div className="dash-form">
          <p>The cinema plays children's videos from YouTube. We chose the videos, but YouTube may show adverts and other videos by the same makers.</p>
          <label className="pg-agree"><input type="checkbox" checked={family.videos} onChange={(e) => { void send<WithFamily>('videos', { videos: e.target.checked }).then((answer) => { if (answer.ok) take(answer); }); }} /><span>Keep the cinema open on the island</span></label>
        </div>
      </details>
      <details>
        <summary>Change your password</summary>
        <Form button="Change password" said="Your password is changed. Other devices are signed out." save={async () => send<WithFamily>('password', { key: await keyFor(family.email, now), next: await keyFor(family.email, next) })} onSaved={(answer) => { setNow(''); setNext(''); take(answer); }}>
          <Password label="Password now" value={now} onChange={setNow} />
          <Password label="New password" isNew value={next} onChange={setNext} />
        </Form>
      </details>
      <details>
        <summary>Get a new recovery code</summary>
        <Form button="Get a new code" save={async () => send<{ code: string }>('code', { key: await keyFor(family.email, forCode) })} onSaved={(answer) => onCode(answer.code)}>
          <p>The old code stops working.</p>
          <Password value={forCode} onChange={setForCode} />
        </Form>
      </details>
      <details>
        <summary>Delete your account</summary>
        <Form danger button="Delete everything" save={async () => send<object>('delete', { key: await keyFor(family.email, forEnd) })} onSaved={() => { family.kids.forEach((kid) => forgetKid(kid.id)); onOut(); }}>
          <p>This removes your details, your children and all their progress, from our side and from this device. It cannot be undone.{family.paidUntil && family.paidUntil > family.now ? ` You lose the time you have paid for, until ${longDate(family.paidUntil)}.` : ''}</p>
          <Password value={forEnd} onChange={setForEnd} />
        </Form>
      </details>
      <div className="dash-foot">
        <button type="button" className="pg-button is-plain is-small" onClick={() => { void send('signout').then(onOut); }}>Sign out</button>
        <a className="pg-link" href="/privacy">Privacy</a>
      </div>
    </section>
  );
}

function EditKid({ kid, onFamily }: { kid: Kid; onFamily: (family: Family) => void }) {
  const [draft, setDraft] = useState<KidDraft>({ name: kid.name, age: kid.age });
  const [sure, setSure] = useState(false);
  const [error, setError] = useState('');
  async function remove() {
    const answer = await send<WithFamily>('kid-remove', { kid: kid.id });
    if (!answer.ok) return setError(answer.error);
    forgetKid(kid.id);
    onFamily(answer.family);
  }
  return (
    <details>
      <summary>{kid.name}, age {AGE_GROUPS[kid.age]}</summary>
      <Form button="Save" save={() => send<WithFamily>('kid-edit', { kid: kid.id, ...draft })} onSaved={(answer) => onFamily(answer.family)}>
        <KidFields kid={draft} onChange={setDraft} />
      </Form>
      <div className="dash-form">
        {sure ? (
          <>
            <p>Take {kid.name} out of your account? All of {kid.name}'s progress is deleted.</p>
            <p className="pg-error" role="alert">{error}</p>
            <div className="dash-foot"><button type="button" className="pg-button is-small is-danger" onClick={() => void remove()}>Delete {kid.name}'s progress</button><button type="button" className="pg-link" onClick={() => setSure(false)}>Keep</button></div>
          </>
        ) : <button type="button" className="pg-link" onClick={() => setSure(true)}>Take {kid.name} out of your account</button>}
      </div>
    </details>
  );
}
