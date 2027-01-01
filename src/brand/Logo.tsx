import './logo.css';
import { PINK, SMILE, SPELL, TEAL, TUNE, YELLOW } from './stacked';

/** The name on one line. In the app it sits on a white plate, so it reads on any colour. */
export function Wordmark({ plate }: { plate?: boolean }) {
  return <img className={plate ? 'wordmark is-plate' : 'wordmark'} src="/brand/spelltune.svg" width="540" height="140" alt="SpellTune" />;
}

/** The big stacked logo on the opening screen, cut out like a sticker. Its parts arrive one after another. */
export function StackedLogo() {
  return (
    <svg className="stacked-logo" viewBox="-22 -22 660 616" role="img" aria-label="SpellTune">
      <g className="logo-edge" aria-hidden="true"><path d={SPELL + TUNE} /><path d={SMILE} /><path className="logo-ray" d={PINK} /><path className="logo-ray" d={YELLOW} /><path className="logo-ray" d={TEAL} /></g>
      <path className="logo-word" fill="#00375f" fillRule="evenodd" d={SPELL} />
      <path className="logo-word" fill="#f26e1b" fillRule="evenodd" d={TUNE} />
      <path className="logo-smile" fill="#ffd046" d={SMILE} />
      <path className="logo-ray" fill="#e35fa6" d={PINK} />
      <path className="logo-ray" fill="#ffd046" d={YELLOW} />
      <path className="logo-ray" fill="#93d1cb" d={TEAL} />
    </svg>
  );
}
