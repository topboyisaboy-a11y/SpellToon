import { useRef } from 'react';
import type { PointerEvent } from 'react';

const SLOP: Record<string, number> = { mouse: 5, pen: 9, touch: 14 };

/**
 * Tells a tap from a drag or pinch on a 3D scene. One finger that barely moves
 * is a tap; there is no time limit, because small children press slowly.
 */
export function useTap(onTap: (clientX: number, clientY: number, pointerType: string) => void) {
  const fingers = useRef(new Set<number>());
  const press = useRef<{ x: number; y: number; tap: boolean } | null>(null);

  return {
    onPointerDown(e: PointerEvent) {
      fingers.current.add(e.pointerId);
      press.current = { x: e.clientX, y: e.clientY, tap: fingers.current.size === 1 && e.button === 0 };
    },
    /** Returns true while something is pressed, so callers can skip hover effects. */
    onPointerMove(e: PointerEvent) {
      const p = press.current;
      if (!p || !fingers.current.size) return false;
      if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > (SLOP[e.pointerType] ?? 10)) p.tap = false;
      return true;
    },
    onPointerUp(e: PointerEvent) {
      fingers.current.delete(e.pointerId);
      const p = press.current;
      if (fingers.current.size || !p) return;
      press.current = null;
      if (p.tap) onTap(e.clientX, e.clientY, e.pointerType);
    },
    onPointerCancel(e: PointerEvent) {
      fingers.current.delete(e.pointerId);
      press.current = null;
    },
  };
}
