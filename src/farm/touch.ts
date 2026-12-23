import type { CSSProperties, PointerEvent } from 'react';

export const vars = (values: Record<string, string | number>) => values as CSSProperties;

/** Finds what is under the finger, for games where a child can rub across several things. */
export function under(e: PointerEvent, selector: string) {
  if (e.pointerType === 'mouse' && !e.buttons && e.type === 'pointermove') return null;
  return document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>(selector) ?? null;
}
