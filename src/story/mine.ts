import type { Made } from './content';

// The last story the child made, kept on this device so that it can be read again from the shelf.
const KEY = 'spelltune-my-story';

export function readMine(): Made {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return saved && typeof saved === 'object' ? (saved as Made) : {};
  } catch {
    return {};
  }
}

export function keepMine(made: Made) {
  try {
    localStorage.setItem(KEY, JSON.stringify(made));
  } catch {
    /* storage can be blocked; the story still works, it is just not on the shelf */
  }
}
