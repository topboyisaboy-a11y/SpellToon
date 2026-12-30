import { useEffect, useRef, useState } from 'react';
import { hush, say } from '../school/voice';
import { EMPTY, NEW_STAMP, NIGERIA, PASSPORT, STAMPS, spotOn } from './stamps';
import type { Stamp } from './stamps';
import { useTrip } from './trip';
import './trip.css';

const picture = (stamp: Stamp) => `/assets/stamps/${stamp.id}.svg`;

/** The child's book of Nigeria: a stamp for every finished trip, each with something to hear and a place on the map. */
export default function Passport({ fresh, onClose }: { /** open it at the stamp that was just won */ fresh: boolean; onClose: () => void }) {
  const stamps = useTrip((s) => s.stamps);
  const won = Math.min(stamps, STAMPS.length);
  const [at, setAt] = useState((stamps - 1) % STAMPS.length);
  const [landing, setLanding] = useState(fresh);
  const box = useRef<HTMLDialogElement>(null);
  const opening = useRef(!stamps ? [EMPTY] : fresh ? [NEW_STAMP, STAMPS[at].say] : [PASSPORT]);
  useEffect(() => {
    box.current?.showModal();
    say(...opening.current);
    return hush;
  }, []);
  const picked = STAMPS[at] as Stamp | undefined;
  const spot = picked?.at && spotOn(picked.at);

  return (
    <dialog className="passport" ref={box} onClose={onClose} aria-labelledby="passport-title">
      <header>
        <h2 id="passport-title">My Nigeria passport</h2>
        <button type="button" className="passport-close" aria-label="Close" onClick={() => box.current?.close()}>×</button>
      </header>
      <div className="passport-page">
        {picked ? (
          <button type="button" key={at} className={`passport-picked${landing ? ' is-landing' : ''}`} onClick={() => say(picked.say)} aria-label={`${picked.name}. Hear it again`}>
            <span className="stamp"><img src={picture(picked)} alt="" draggable="false" /></span>
          </button>
        ) : <span className="passport-picked"><span className="stamp is-empty"><b aria-hidden="true">?</b></span></span>}
        <svg className="passport-map" viewBox="-3 -16 126 117" role="img" aria-label={spot ? `${picked!.name} on the map of Nigeria` : 'The map of Nigeria'}>
          <path d={NIGERIA} className={picked && !spot ? 'is-lit' : ''} />
          {STAMPS.slice(0, won).map((stamp, i) => stamp.at && i !== at && <circle key={stamp.id} cx={spotOn(stamp.at).x} cy={spotOn(stamp.at).y} r="2" />)}
          {spot && <path key={at} className="passport-pin" transform={`translate(${spot.x} ${spot.y})`} d="M0 0Q-9-10-9-16A9 9 0 0 1 9-16Q9-10 0 0z" />}
          {spot && <circle className="passport-eye" cx={spot.x} cy={spot.y - 16} r="3.4" />}
        </svg>
        <p aria-live="polite">{picked ? <><strong>{picked.name}</strong> {picked.say}</> : EMPTY}</p>
      </div>
      <ol className="passport-stamps">
        {STAMPS.map((stamp, i) => {
          const times = Math.ceil((stamps - i) / STAMPS.length);
          return (
            <li key={stamp.id}>
              {i < won ? (
                <button type="button" className="stamp" aria-label={times > 1 ? `${stamp.name}, won ${times} times` : stamp.name} aria-pressed={i === at}
                  onClick={() => { setLanding(false); setAt(i); say(stamp.say); }}>
                  <img src={picture(stamp)} alt="" draggable="false" />
                  {times > 1 && <b aria-hidden="true">{times}</b>}
                </button>
              ) : <span className="stamp is-empty"><b role="img" aria-label="Not here yet">?</b></span>}
            </li>
          );
        })}
      </ol>
    </dialog>
  );
}
