import { useEffect, useState } from 'react';
import type { FamilyLine, Overview, Show } from '../shared/admin';
import { PAGE, SHOWS, SOON } from '../shared/admin';
import { AGE_GROUPS, PLANS } from '../shared/plan';
import { send } from '../family/api';
import { Field } from '../parents/parts';
import { longDate } from '../parents/paying';
import { dayIn, plural, sayDay } from './words';

const DAY = 864e5;
const NAMES: Record<Show, string> = { all: 'All', active: 'Played this week', quiet: 'Not played this week', ending: `Free days end within ${SOON} days`, over: 'Free days over, not paid', paid: 'Paid' };
const families = (n: number) => plural(n, 'family', 'families');

function lastPlayed(day: string | null, now: number) {
  if (!day) return 'not played yet';
  const days = Math.round((Date.parse(dayIn(now)) - Date.parse(day)) / DAY);
  return days <= 0 ? 'played today' : days === 1 ? 'played yesterday' : days < 14 ? `played ${days} days ago` : `last played ${sayDay(day)}`;
}
function freeDays(family: FamilyLine, now: number) {
  if (family.paidUntil && family.paidUntil > now) return `Paid until ${longDate(family.paidUntil)}${family.test ? ' (test payment)' : ''}`;
  const left = Math.ceil((family.trialEnds - now) / DAY);
  return left > 0 ? `${plural(left, 'free day')} left` : `Free days ended ${sayDay(dayIn(family.trialEnds))}`;
}

/** Every family with an account, newest first. */
export default function Families({ data, onOut }: { data: Overview; onOut: () => void }) {
  const { families: counts, now } = data;
  const [show, setShow] = useState<Show>('all');
  const [find, setFind] = useState('');
  const [list, setList] = useState<{ total: number; families: FamilyLine[] } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let gone = false;
    const timer = window.setTimeout(() => void send<{ total: number; families: FamilyLine[] }>('admin/families', { show, find }).then((answer) => {
      if (gone) return;
      if (answer.ok) { setList(answer); setError(''); } else if (answer.status === 401) onOut(); else setError(answer.error);
    }), find ? 300 : 0);
    return () => { gone = true; window.clearTimeout(timer); };
  }, [show, find, now, onOut]);

  async function more() {
    if (!list) return;
    const answer = await send<{ total: number; families: FamilyLine[] }>('admin/families', { show, find, skip: list.families.length });
    if (answer.ok) setList({ total: answer.total, families: [...new Map([...list.families, ...answer.families].map((f) => [f.id, f])).values()] });
    else setError(answer.error);
  }

  return (
    <section className="dash-block">
      <h2>{families(counts.total)} with {counts.kids === 1 ? 'one child' : `${counts.kids.toLocaleString('en')} children`}</h2>
      <p>{counts.yearly.toLocaleString('en')} picked the yearly plan and {counts.monthly.toLocaleString('en')} the monthly one. {(counts.total - counts.yearly - counts.monthly).toLocaleString('en')} have not picked a plan.</p>
      <div className="ad-pick" role="group" aria-label="Which families">
        {SHOWS.map((key) => <button type="button" key={key} aria-pressed={key === show} onClick={() => setShow(key)}>{NAMES[key]} <span>{(key === 'all' ? counts.total : counts[key]).toLocaleString('en')}</span></button>)}
      </div>
      <Field label="Find a parent by name, email or phone" type="search" autoComplete="off" value={find} onChange={(e) => setFind(e.target.value)} />
      <p role="status" className="ad-found">{error || (!list ? 'Loading…' : find ? `${families(list.total)} found` : list.total ? '' : counts.total ? 'No families here.' : 'Nobody has signed up yet.')}</p>
      <ul className="ad-families">
        {list?.families.map((family) => (
          <li key={family.id}>
            <div><strong>{family.name}</strong><a href={`mailto:${family.email}`}>{family.email}</a>{family.phone && <a href={`tel:${family.phone.replace(/[^\d+]/g, '')}`}>{family.phone}</a>}</div>
            <div><span>{freeDays(family, now)}</span><span>Joined {sayDay(dayIn(family.created))}</span><span>{family.plan ? `${PLANS[family.plan].name} plan` : 'No plan picked'}</span></div>
            <ul>{family.kids.length ? family.kids.map((kid, i) => <li key={i}><b>Age {AGE_GROUPS[kid.age]}</b> {plural(kid.games, 'game')}, {plural(kid.trips, 'trip')}, {lastPlayed(kid.last, now)}</li>) : <li>No children added</li>}</ul>
          </li>
        ))}
      </ul>
      {list && list.families.length < list.total && <button type="button" className="pg-button is-plain is-small" onClick={() => void more()}>Show {Math.min(PAGE, list.total - list.families.length)} more</button>}
      <p className="ad-note">Families who signed up before {sayDay(data.began)} appear here the next time they open SpellTune.</p>
    </section>
  );
}
