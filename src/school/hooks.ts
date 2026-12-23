import { useEffect, useRef } from 'react';
import { useGameSettings } from '../settings/gameSettings';
import { AGES } from './content';

/** The age group chosen for this child, 0 to 2. */
export function useLevel() {
  const difficulty = useGameSettings((s) => s.difficulty);
  return AGES.find((age) => age.difficulty === difficulty)!.level;
}

/** Says the first words of a step, once. */
export function useOpening(tell: (...lines: string[]) => void, ...lines: string[]) {
  const opening = useRef({ tell, lines });
  useEffect(() => opening.current.tell(...opening.current.lines), []);
}

/** Runs something later, unless the child has already moved on. */
export function useLater() {
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);
  return (run: () => void, ms: number) => timers.current.push(window.setTimeout(run, ms));
}
