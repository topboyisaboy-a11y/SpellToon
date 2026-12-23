import { useSyncExternalStore } from 'react';
import { isMuted } from '../engine/ehaan/shell/settings';
import { clipName } from './content';

// Aunty Ada's voice: recorded clips, played one after another. New words always
// replace the old ones, so a quick child never waits for a sentence to finish.
let clip: HTMLAudioElement | null = null;
let turn = 0;
let speaking = false;
const listeners = new Set<() => void>();

function setSpeaking(value: boolean) {
  if (speaking === value) return;
  speaking = value;
  listeners.forEach((listener) => listener());
}

export function hush() {
  turn++;
  clip?.pause();
  clip = null;
  setSpeaking(false);
}

export function say(...lines: string[]) {
  hush();
  if (isMuted()) return;
  const mine = turn;
  const next = (i: number) => {
    if (mine !== turn) return;
    if (i === lines.length) return setSpeaking(false);
    const audio = new Audio(`${import.meta.env.BASE_URL}assets/audio/school/${clipName(lines[i])}.mp3`);
    clip = audio;
    audio.onended = () => next(i + 1);
    // a missing clip or blocked sound must never stop the lesson: the words are on screen
    audio.play().then(() => mine === turn && setSpeaking(true), () => mine === turn && setSpeaking(false));
  };
  next(0);
}

export function useSpeaking() {
  return useSyncExternalStore((listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, () => speaking);
}
