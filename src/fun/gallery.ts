import type { PageId, PaintId } from './art.ts';

// The child's own pictures, kept on this device. Only the lines and colours are kept, so they take little room.
export type StampId = 'flower' | 'star' | 'heart' | 'butterfly' | 'balloon' | 'fish';
export const STAMPS: Record<StampId, string> = { flower: 'safari/flower.webp', star: 'story/star.webp', heart: 'fun/shape-heart.svg', butterfly: 'safari/butterfly.webp', balloon: 'fun/balloon.webp', fish: 'safari/fish.webp' };
export type Mark =
  | { on: 'line'; paint: PaintId | 'rainbow'; size: number; dots: number[] }
  | { on: 'stamp'; stamp: StampId; x: number; y: number }
  | { on: 'splat'; paint: PaintId; x: number; y: number; r: number; turn: number };
export type Art =
  | { of: 'page'; page: PageId; paints: (PaintId | null)[] }
  | { of: 'paper'; marks: Mark[]; mirror?: boolean; begin?: string };

const KEY = 'spelltune-gallery';
export const FRAMES = 8;

export function readGallery(): Art[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(saved) ? (saved as Art[]) : [];
  } catch {
    return [];
  }
}

/** Hangs the newest picture first, and lets the oldest go when the wall or the device is full. */
export function hang(art: Art) {
  let all = [art, ...readGallery()].slice(0, FRAMES);
  while (all.length) {
    try {
      return localStorage.setItem(KEY, JSON.stringify(all));
    } catch {
      all = all.slice(0, -1);
    }
  }
}
