import { useState } from 'react';
import type { Day } from './week-days';

const minutesOf = (n: number) => `${n} minute${n === 1 ? '' : 's'}`;
const gamesOf = (n: number) => `${n} game${n === 1 ? '' : 's'}`;

/** Minutes played on each of the last seven days. Point at a day, or move to it with Tab, to read it. */
export default function Week({ days }: { days: Day[] }) {
  const most = Math.max(...days.map((day) => day.minutes));
  const top = Math.max(10, Math.ceil(most / 10) * 10);
  const [at, setAt] = useState<number | null>(null);
  const shown = at === null ? null : days[at];
  const marked = days.findLastIndex((day) => day.minutes === most && most > 0);
  return (
    <figure className="week">
      <figcaption>Minutes played each day</figcaption>
      <div className="week-plot" onPointerLeave={() => setAt(null)}>
        <span className="week-line" style={{ bottom: '100%' }}>{top}</span>
        <span className="week-line" style={{ bottom: '50%' }}>{top / 2}</span>
        {days.map((day, i) => (
          <button type="button" key={day.key} className="week-day" aria-label={`${day.long}: ${minutesOf(day.minutes)}, ${gamesOf(day.games)} finished`}
            onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)} onBlur={() => setAt(null)} onClick={() => setAt(i)}>
            <span className="week-bar" style={{ height: `${(day.minutes / top) * 100}%` }}>{i === marked && at === null && <b>{day.minutes}</b>}</span>
            <span className="week-name">{day.short}</span>
          </button>
        ))}
        {shown && at !== null && (
          <span className={`week-tip${at < 2 ? ' is-left' : at > 4 ? ' is-right' : ''}`} style={{ left: `${((at + 0.5) / 7) * 100}%`, bottom: `calc(${(shown.minutes / top) * 100}% + 8px)` }} aria-hidden="true">
            <b>{minutesOf(shown.minutes)}</b>{gamesOf(shown.games)} finished
          </span>
        )}
      </div>
    </figure>
  );
}
