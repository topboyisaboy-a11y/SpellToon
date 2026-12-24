import { useState } from 'react';

const sum = () => { const n = crypto.getRandomValues(new Uint8Array(2)); return [6 + (n[0] % 4), 4 + (n[1] % 6)] as const; };

/** A sum most children of 3 to 7 cannot do yet, so they stay on the island. */
export default function Gate({ onOpen }: { onOpen: () => void }) {
  const [[a, b], setSum] = useState(sum);
  const [answer, setAnswer] = useState('');
  const [wrong, setWrong] = useState(false);
  return (
    <main className="pg-narrow">
      <form className="pg-form" onSubmit={(e) => {
        e.preventDefault();
        if (Number(answer) === a * b) return onOpen();
        setWrong(true);
        setAnswer('');
        setSum(sum());
      }}>
        <h1>For grown-ups</h1>
        <label className="pg-field"><span>To open this page, answer this: {a} × {b}</span>
          <input inputMode="numeric" autoComplete="off" autoFocus value={answer} onChange={(e) => setAnswer(e.target.value)} aria-describedby="gate-wrong" /></label>
        <p className="pg-error" id="gate-wrong" role="alert">{wrong && 'That is not it. Here is a new one.'}</p>
        <button className="pg-button">Open</button>
        <a className="pg-link" href="/play">Back to the island</a>
      </form>
    </main>
  );
}
