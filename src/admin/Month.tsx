import { useState } from 'react';
import type { Overview } from '../shared/admin';
import { MEASURES, plural, sayDay, sayTime, total } from './words';
import type { Measure } from './words';

/** A round number a little above the tallest bar, that halves nicely. */
function roof(most: number) {
  const step = 10 ** Math.floor(Math.log10(Math.max(most, 1)));
  return Math.max(4, [1, 2, 4, 6, 10].map((n) => n * step).find((n) => n >= most)!);
}

/** Today in words, then the last 30 days as bars, one measure at a time. */
export default function Month({ data: { days, began } }: { data: Overview }) {
  const [what, setWhat] = useState<Measure>('players');
  const [at, setAt] = useState<number | null>(null);
  const today = days[days.length - 1];
  const before = days[days.length - 2];
  const { title, say } = MEASURES[what];
  const top = roof(Math.max(...days.map((day) => day[what])));
  const shown = at === null ? null : days[at];
  return (
    <section className="dash-block">
      <h2>{today.players ? `${plural(today.players, 'player')} so far today, ${today.fresh} of them new` : 'Nobody has played yet today'}</h2>
      <p>They finished {plural(today.games, 'game')} and played for {sayTime(today.minutes)}. Yesterday there {before.players === 1 ? 'was' : 'were'} {plural(before.players, 'player')}.</p>
      <div className="ad-pick" role="group" aria-label="What to show">
        {(Object.keys(MEASURES) as Measure[]).map((key) => <button type="button" key={key} aria-pressed={key === what} onClick={() => setWhat(key)}>{MEASURES[key].button}</button>)}
      </div>
      <figure className="ad-month">
        <figcaption>{title}, last 30 days</figcaption>
        <div className="ad-plot" onPointerLeave={() => setAt(null)}>
          <span className="week-line" style={{ bottom: '100%' }}>{top.toLocaleString('en')}</span>
          <span className="week-line" style={{ bottom: '50%' }}>{(top / 2).toLocaleString('en')}</span>
          {days.map((day, i) => (
            <button type="button" key={day.day} className={`ad-day${i === at ? ' is-at' : ''}`} aria-label={`${sayDay(day.day, true)}: ${say(day[what])}`} onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)} onBlur={() => setAt(null)} onClick={() => setAt(i)}>
              <span style={{ height: `${(day[what] / top) * 100}%` }} />
              {(days.length - 1 - i) % 7 === 0 && <small>{i === days.length - 1 ? 'Today' : sayDay(day.day)}</small>}
            </button>
          ))}
          {shown && at !== null && (
            <span className={`week-tip${at < 6 ? ' is-left' : at > 23 ? ' is-right' : ''}`} style={{ left: `${((at + 0.5) / days.length) * 100}%`, bottom: `calc(${(shown[what] / top) * 100}% + 8px)` }} aria-hidden="true">
              <b>{say(shown[what])}</b>{sayDay(shown.day, true)}
            </span>
          )}
        </div>
      </figure>
      <p className="ad-note">A player here is one phone, tablet or computer that opened the island that day, signed in or not. Two children sharing a phone count as one. Counting began on {sayDay(began)}.</p>
      <details className="ad-table">
        <summary>See the numbers</summary>
        <div>
          <table>
            <thead><tr><th scope="col">Day</th><th scope="col">Players</th><th scope="col">New</th><th scope="col">Games</th><th scope="col">Minutes</th><th scope="col">Sign-ups</th></tr></thead>
            <tbody>
              <tr><th scope="row">All 30 days</th>{(['players', 'fresh', 'games', 'minutes', 'joined'] as const).map((key) => <td key={key}>{key === 'players' ? '' : total(days, key).toLocaleString('en')}</td>)}</tr>
              {[...days].reverse().map((day) => <tr key={day.day}><th scope="row">{sayDay(day.day)}</th>{(['players', 'fresh', 'games', 'minutes', 'joined'] as const).map((key) => <td key={key}>{day[key].toLocaleString('en')}</td>)}</tr>)}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
