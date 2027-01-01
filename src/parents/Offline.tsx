import { useEffect } from 'react';
import { fromHome, isApple, useInstall } from '../offline/install';
import { lookSaved, removeSaved, saveAll, stopSaving, useSaved } from '../offline/offline';
import { useOnline } from '../offline/online';

const mb = (bytes: number) => Math.max(1, Math.round(bytes / 1e6));

/** Putting SpellTune on the home screen, and keeping the games for when there is no internet. */
export default function Offline() {
  const { state, have, whole, error } = useSaved();
  const online = useOnline();
  useEffect(() => { void lookSaved(); }, []);
  const left = mb(whole - have);
  // on an iPhone the home screen app keeps its own things, so the games have to be saved from inside it
  const appFirst = isApple && !fromHome;
  return (
    <section className="dash-block dash-offline">
      <h2>{state === 'all' ? 'Every game is saved on this device' : 'Play without internet'}</h2>
      <p>{state === 'all' ? 'Your child can play with no internet and no data. Only the Little Cinema still needs internet. New games are saved by themselves when this device is on Wi-Fi.'
        : 'Save the games on this device and your child can play with no internet and no data. Only the Little Cinema still needs internet.'}</p>
      <HomeScreen />
      {appFirst || state === 'looking' ? null : state === 'cannot' ? <p>This browser cannot save the games. Try Chrome, or Safari on an iPhone.</p>
        : state === 'saving' ? (
          <div className="dash-saving">
            <div className="dash-meter" role="progressbar" aria-label="Saving the games" aria-valuemin={0} aria-valuemax={mb(whole) || 1} aria-valuenow={whole ? mb(have) : 0}><span style={{ width: `${whole ? (have / whole) * 100 : 0}%` }} /></div>
            <p>{whole ? `${mb(have)} of ${mb(whole)} MB saved.` : 'Getting ready…'} Keep this page open.</p>
            <button type="button" className="pg-button is-plain is-small" onClick={stopSaving}>Stop</button>
          </div>
        ) : state === 'some' ? (
          <div className="dash-saving">
            <button type="button" className="pg-button is-small" disabled={!online} onClick={() => void saveAll()}>{have > whole * 0.3 ? 'Save the rest' : 'Save all games'} ({left} MB)</button>
            <p>{online ? 'Use Wi-Fi if your data is small.' : 'Connect to the internet to save them.'}</p>
          </div>
        ) : <button type="button" className="pg-link" onClick={() => void removeSaved()}>Remove them to free space</button>}
      <p className="pg-error" role="status">{state === 'saving' ? '' : error}</p>
    </section>
  );
}

function HomeScreen() {
  const { event, done } = useInstall();
  if (done) return null;
  if (isApple) {
    return (
      <ol className="dash-steps">
        <li>Open this page in Safari, tap the Share button, then <b>Add to Home Screen</b>.</li>
        <li>Open SpellTune from your home screen, go to For parents and sign in.</li>
        <li>Save the games from there.</li>
      </ol>
    );
  }
  return event
    ? <button type="button" className="pg-button is-plain is-small" onClick={() => void event.prompt().then(() => useInstall.setState({ event: null }))}>Put SpellTune on the home screen</button>
    : <p>To open SpellTune like an app, open your browser’s menu and choose <b>Add to home screen</b> or <b>Install</b>.</p>;
}
