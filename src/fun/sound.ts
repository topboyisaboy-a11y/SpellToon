// The instruments of Fun Park. They are made by the browser, so there are no sound files to load.
import { useEffect, useRef } from 'react';
import { audio } from '../engine/ehaan/shell/audio/feedback';
import { isMuted } from '../engine/ehaan/shell/settings';
import { reading } from '../school/voice';
import type { Hit, InstrumentId } from './content';

/** One note that slides from one pitch to another and fades away. */
function note(type: OscillatorType, start: number, end: number, seconds: number, loud: number) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const now = ac.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(start, now);
  osc.frequency.exponentialRampToValueAtTime(end, now + seconds * 0.6);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(loud, 0.001), now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start(now);
  osc.stop(now + seconds + 0.03);
}

/** A short rattle, like beads or seeds. */
function rattle(seconds: number, loud: number) {
  const ac = audio();
  if (!ac) return;
  const buffer = ac.createBuffer(1, Math.ceil(ac.sampleRate * seconds), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2;
  const source = ac.createBufferSource();
  const filter = ac.createBiquadFilter();
  const gain = ac.createGain();
  source.buffer = buffer;
  filter.type = 'highpass';
  filter.frequency.value = 4200;
  gain.gain.value = loud;
  source.connect(filter).connect(gain).connect(ac.destination);
  source.start();
}

export function hit(on: InstrumentId, loud = 1, high = 1) {
  if (isMuted()) return;
  switch (on) {
    case 'drum': note('sine', 330 * high, 150 * high, 0.26, 0.6 * loud); return note('triangle', 520 * high, 260 * high, 0.08, 0.2 * loud);
    case 'shekere': return rattle(0.17, 0.55 * loud);
    case 'gong': note('square', 830 * high, 828 * high, 0.28, 0.07 * loud); note('sine', 1246 * high, 1244 * high, 0.34, 0.16 * loud); return note('sine', 2210 * high, 2200 * high, 0.14, 0.07 * loud);
    case 'flute': note('sine', 700 * high, 710 * high, 0.42, 0.24 * loud); return note('triangle', 1400 * high, 1418 * high, 0.3, 0.035 * loud);
    case 'pot': note('sine', 95 * high, 210 * high, 0.32, 0.75 * loud); return note('sine', 420 * high, 300 * high, 0.05, 0.16 * loud);
  }
}

/** Plays a row of hits. `show` is told about each one as it sounds. */
export function playAll(later: (run: () => void, ms: number) => void, hits: Hit[], beat: number, show: (i: number) => void) {
  hits.forEach((h, i) => later(() => {
    hit(h.on, h.loud, h.high);
    show(i);
  }, h.at * beat));
  return (hits.at(-1)!.at + 1) * beat;
}

/** Gives a function that waits until Aunty Ada has stopped talking, and then runs something. */
export function useQuiet() {
  const timer = useRef(0);
  useEffect(() => () => clearInterval(timer.current), []);
  return (run: () => void) => {
    clearInterval(timer.current);
    let quiet = 0;
    timer.current = window.setInterval(() => {
      quiet = reading() ? 0 : quiet + 1;
      if (quiet < 5) return;
      clearInterval(timer.current);
      run();
    }, 110);
  };
}

/** Runs something once, when a step appears. */
export function useStart(run: () => void) {
  const first = useRef(run);
  useEffect(() => first.current(), []);
}
