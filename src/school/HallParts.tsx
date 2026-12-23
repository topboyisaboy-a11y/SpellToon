import { useGameSettings } from '../settings/gameSettings';
import AuntyAda from './AuntyAda';
import { AGES } from './content';
import { useLevel } from './hooks';
import { say } from './voice';

/** Aunty Ada with her speech bubble. Tapping her says it again. */
export function AdaSays({ lines, spoken = lines, happy }: { lines: string[]; spoken?: string[]; happy?: boolean }) {
  return (
    <div className="ada-row">
      <button type="button" className="ada-button" aria-label="Hear it again" onClick={() => say(...spoken)}><AuntyAda happy={happy} /></button>
      <p className="ada-bubble" aria-live="polite">{lines.join(' ')}</p>
    </div>
  );
}

export function AgePicker() {
  const level = useLevel();
  const setDifficulty = useGameSettings((s) => s.setDifficulty);
  return (
    <div className="ages" role="group" aria-label="How old are you?">
      <span>How old are you?</span>
      {AGES.map((age) => (
        <button type="button" key={age.level} aria-pressed={age.level === level} onClick={() => setDifficulty(age.difficulty)}>
          {age.label}
        </button>
      ))}
    </div>
  );
}
