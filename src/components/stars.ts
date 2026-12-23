// Stars kids collect by popping balloons on the loading screen.
export const STARS_KEY = 'spelltune-stars';

export function readStars(): number {
  try {
    return Number(localStorage.getItem(STARS_KEY)) || 0;
  } catch {
    return 0;
  }
}

export function addStars(n: number) {
  try {
    localStorage.setItem(STARS_KEY, String(readStars() + n));
  } catch {
    /* storage can be blocked; stars are a bonus, not progress */
  }
}
