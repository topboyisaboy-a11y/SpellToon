import { useEffect, useRef, useState } from 'react';
import { vars } from '../farm/touch';
import { useHome } from '../family/store';
import { useOnline } from '../offline/online';
import { AdaSays } from '../school/HallParts';
import { hush, say } from '../school/voice';
import { CLOSED, MORE, NO_INTERNET, SHELVES, VIDEOS, WELCOME } from './videos';
import type { Video } from './videos';
import { play } from './player';
import './cinema.css';

const still = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
const minutes = (s: number) => (s < 60 ? 'Under a minute' : `${Math.round(s / 60)} minute${Math.round(s / 60) === 1 ? '' : 's'}`);

/** Little Cinema: YouTube videos for children on a big screen. Free for everyone, and nothing is won by watching. */
export default function Cinema() {
  const allowed = useHome((s) => s.home?.videos ?? true);
  const online = useOnline();
  const open = allowed && online;
  const [showing, setShowing] = useState<Video | null>(null);
  const [last, setLast] = useState<Video | null>(null);
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const next = VIDEOS[(last ? VIDEOS.indexOf(last) + 1 : 0) % VIDEOS.length];
  const line = !allowed ? CLOSED : !online ? NO_INTERNET : last ? MORE : WELCOME;

  useEffect(() => {
    if (!showing) say(line);
    return hush;
  }, [showing, line]);

  useEffect(() => {
    if (!showing || !box.current) return;
    return play(box.current, showing.id, {
      end: () => { setLast(showing); setShowing(null); },
      fail: () => { setFailed(true); setShowing(null); },
    });
  }, [showing]);

  function watch(video: Video) {
    hush();
    setFailed(false);
    setShowing(video);
  }

  return (
    <>
      <div className={`cinema-stage${showing ? ' is-showing' : ''}`}>
        <div className="cinema-screen">
          {showing ? <div className="cinema-player" ref={box} aria-label={showing.title} />
            : open ? (
              <button type="button" className="cinema-poster" onClick={() => watch(next)} aria-label={`Play ${next.title}`}>
                <img src={still(next.id)} alt="" referrerPolicy="strict-origin-when-cross-origin" />
                <span className="cinema-play" aria-hidden="true" />
                <strong>{next.title}</strong>
              </button>
            ) : <div className="cinema-closed" aria-hidden="true" />}
        </div>
      </div>
      <section className="activity-section school-hall cinema-hall">
        <AdaSays lines={failed ? ['That video did not open. Check the internet, or try another one.'] : [line]} spoken={[line]} />
        {open && SHELVES.map((shelf) => (
          <div key={shelf.title} className="cinema-shelf" style={vars({ '--color': shelf.color })}>
            <h2>{shelf.title}</h2>
            <div className="cinema-row">
              {shelf.videos.map((video) => (
                <button type="button" key={video.id} className="cinema-card" aria-pressed={showing === video} onClick={() => watch(video)}>
                  <span className="cinema-still"><img src={still(video.id)} alt="" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" /></span>
                  <strong>{video.title}</strong>
                  <small>{video.by}, {minutes(video.length).toLowerCase()}</small>
                </button>
              ))}
            </div>
          </div>
        ))}
        {open && <p className="cinema-note">These videos play from YouTube, which may show adverts.</p>}
      </section>
    </>
  );
}
