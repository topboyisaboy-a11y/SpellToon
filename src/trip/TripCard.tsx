import { useEffect, useRef } from 'react';
import { gameAt } from '../family/lessons';
import { AGES } from '../school/content';
import { say } from '../school/voice';
import { useGameSettings } from '../settings/gameSettings';
import { HOW_OLD, STAMPS } from './stamps';
import { nextStop, useTrip } from './trip';
import './trip.css';

/** Today's three games on the island, with the passport waiting at the end of the path. */
export function TripCard({ onGo, onPassport }: { onGo: (id: string) => void; onPassport: () => void }) {
  const { trip, stamps } = useTrip();
  const next = nextStop(trip);
  const won = STAMPS[(stamps - 1) % STAMPS.length];
  return (
    <section className={`trip${next ? '' : ' is-done'}`} aria-labelledby="trip-title">
      <h2 id="trip-title">{next ? 'Today’s trip' : <>Trip finished! <small>A new one comes tomorrow.</small></>}</h2>
      <div className="trip-path">
        {trip.stops.map((id) => {
          const { place, game } = gameAt(id)!;
          const done = trip.done.includes(id);
          return (
            <button type="button" key={id} className={`trip-stop${done ? ' is-done' : id === next ? ' is-next' : ''}`} onClick={() => onGo(id)}
              aria-label={`${game.title}, in ${place.name}${done ? '. Finished' : ''}`}>
              <img src={place.picture} alt="" draggable="false" />
              {done && <span aria-hidden="true">⭐</span>}
            </button>
          );
        })}
        <button type="button" className="trip-stamp" onClick={onPassport} aria-label="My Nigeria passport">
          {next || !won ? <b aria-hidden="true">?</b> : <img src={`/assets/stamps/${won.id}.svg`} alt="" draggable="false" />}
        </button>
      </div>
      {next ? <button type="button" className="game-button trip-go" onClick={() => onGo(next)}>{trip.done.length ? 'Go on' : 'Go!'}</button>
        : <button type="button" className="game-button trip-go" onClick={onPassport}>My passport</button>}
    </section>
  );
}

/** Asked once, before the first trip of a child whose parent has not told us. */
export function HowOld({ onPick, onClose }: { onPick: () => void; onClose: () => void }) {
  const setDifficulty = useGameSettings((s) => s.setDifficulty);
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => { box.current?.showModal(); say(HOW_OLD); }, []);
  return (
    <dialog className="who how-old" ref={box} onClose={onClose} aria-labelledby="old-title">
      <h2 id="old-title">{HOW_OLD}</h2>
      <div>
        {AGES.map((age) => (
          <button type="button" key={age.level} onClick={() => { setDifficulty(age.difficulty); onPick(); }}><span>{age.label}</span></button>
        ))}
      </div>
    </dialog>
  );
}
