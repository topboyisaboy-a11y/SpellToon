import { useState } from 'react';
import type { Overview } from '../shared/admin';
import type { AgeGroup } from '../shared/plan';
import { AGE_GROUPS } from '../shared/plan';
import { PLACES, gameAt } from '../family/lessons';
import { plural } from './words';

const FIRST = 8;

/** Which games children finish, most first, and which ones nobody has opened. */
export default function Games({ plays }: { plays: Overview['plays'] }) {
  const [age, setAge] = useState<AgeGroup | null>(null);
  const [all, setAll] = useState(false);
  const times = new Map<object, number>();
  for (const [lesson, level, n] of plays) {
    const game = gameAt(lesson)?.game;
    if (game && (age === null || level === age)) times.set(game, (times.get(game) ?? 0) + n);
  }
  const trips = plays.reduce((sum, [lesson, level, n]) => sum + (lesson === 'trip' && (age === null || level === age) ? n : 0), 0);
  const list = PLACES.flatMap((place) => place.games.map((game) => ({ game, place, n: times.get(game) ?? 0 }))).sort((a, b) => b.n - a.n);
  const played = list.filter(({ n }) => n);
  const never = list.filter(({ n }) => !n);
  const most = played[0]?.n ?? 1;
  return (
    <section className="dash-block">
      <h2>{played.length ? `${played[0].game.title} is the favourite game` : 'No games finished yet'}</h2>
      <p>Games finished in the last 30 days. {plural(trips, 'daily trip')} finished too.</p>
      <div className="ad-pick" role="group" aria-label="Age">
        <button type="button" aria-pressed={age === null} onClick={() => setAge(null)}>All ages</button>
        {AGE_GROUPS.map((label, i) => <button type="button" key={label} aria-pressed={age === i} onClick={() => setAge(i as AgeGroup)}>Age {label}</button>)}
      </div>
      <ol className="ad-games">
        {(all ? played : played.slice(0, FIRST)).map(({ game, place, n }) => (
          <li key={place.name + game.title}>
            <span><strong>{game.title}</strong> {place.name}</span><b>{n.toLocaleString('en')}</b>
            <span className="dash-meter" aria-hidden="true"><span style={{ width: `${(n / most) * 100}%` }} /></span>
          </li>
        ))}
      </ol>
      {played.length > FIRST && <button type="button" className="pg-link" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${played.length}`}</button>}
      {never.length > 0 && played.length > 0 && (
        <details className="ad-table"><summary>{plural(never.length, 'game')} nobody has finished{age === null ? '' : ' at this age'}</summary><p>{never.map(({ game }) => game.title).join(', ')}</p></details>
      )}
    </section>
  );
}
