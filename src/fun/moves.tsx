// Fun Park, second part: music, hopping, seeds and stones, football, and stop and go.
import { useEffect, useRef, useState } from 'react';
import { buzz, chime } from '../engine/ehaan/shell/audio/feedback';
import { vars } from '../farm/touch';
import { shuffle } from '../market/goods';
import { Go, Pic } from '../market/Parts';
import { useLater, useOpening } from '../school/hooks';
import {
  ACTS, FINISHED, BAND, BAND_DONE, COUNT_ON, DANCE, DANCE_DONE, DANCE_TURNED, DRIVE, DRIVE_DONE, FLIP, FLIP_DONE, FROZEN, FROZEN_TURNED, GOAL, INSTRUMENTS, I_SAID, KEEPER, MY_TURN, NEXT_HOLE, NOT_SAID, OPPOSITE,
  POWER, POWER_DONE, PULSE, PULSE_DONE, RED_STOP, SAYS, SAYS_DONE, SAYS_EASY, SOW, SOWN, SOWN_GUESS, SOW_GUESS, THREE, THREE_DRAW, THREE_LOST, THREE_WON, TOO_SOON, YELLOW, hopSay, orderSay,
} from './content';
import type { Act, InstrumentId } from './content';
import { Dots, Seeds } from './Parts';
import type { Props } from './Parts';
import { hit, useQuiet, useStart } from './sound';

const art = (name: string) => `story/${name}.svg`;

/* ---- music ---- */
export function BandStep({ step, done, tell, voice, win }: Props<'band'>) {
  useOpening(tell, BAND);
  const later = useLater();
  const [heard, setHeard] = useState<InstrumentId[]>([]);
  const [lit, setLit] = useState<InstrumentId | null>(null);
  function play(id: InstrumentId) {
    hit(id);
    later(() => hit(id), 260);
    later(() => hit(id), 390);
    setLit(id);
    later(() => setLit(null), 500);
    if (heard.includes(id)) return;
    setHeard([...heard, id]);
    later(() => voice(INSTRUMENTS[id].fact), 620);
  }
  return (
    <div className="room-board p-echo is-band is-mine">
      <div className="p-pads" data-n={step.players.length}>
        {step.players.map((id) => (
          <button type="button" key={id} aria-label={INSTRUMENTS[id].name} className={`p-pad${lit === id ? ' is-lit' : ''}${heard.includes(id) ? ' is-heard' : ''}`} onClick={() => play(id)}><Pic of={INSTRUMENTS[id].picture} /><b>{INSTRUMENTS[id].name}</b></button>
        ))}
      </div>
      <Go label={FINISHED} done={done} disabled={heard.length < step.players.length} onClick={() => win(BAND_DONE)} />
    </div>
  );
}

/** A ring closes on every beat. A tap close to the beat counts; any other tap is just music. */
export function PulseStep({ step, done, tell, win }: Props<'pulse'>) {
  useOpening(tell, PULSE);
  const quiet = useQuiet();
  const began = useRef(0);
  const last = useRef(-1);
  const ring = useRef<HTMLSpanElement>(null);
  const [going, setGoing] = useState(false);
  const [hits, setHits] = useState(0);
  const { beat, beats, on } = step;
  useStart(() => quiet(() => { began.current = performance.now(); setGoing(true); }));

  useEffect(() => {
    if (!going || done) return;
    let frame = 0, count = 0;
    const tick = () => {
      const now = (performance.now() - began.current) / beat;
      if (Math.floor(now) > count) {
        count = Math.floor(now);
        hit('shekere', 0.35);
      }
      if (ring.current) ring.current.style.scale = String(2.1 - 1.1 * (now % 1));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [going, done, beat]);

  function tap() {
    hit(on);
    if (!going) return;
    const now = (performance.now() - began.current) / beat, near = Math.round(now);
    if (Math.abs(now - near) > 0.3 || near === last.current) return;
    last.current = near;
    setHits(hits + 1);
    if (hits + 1 === beats) win(PULSE_DONE);
  }
  return (
    <div className="room-board p-pulse">
      <Dots of={beats} at={hits} />
      <button type="button" className="p-beat" aria-label="Tap the beat" disabled={done} onPointerDown={tap} onKeyDown={(e) => e.key === ' ' && tap()}>
        {going && !done && <span className="p-ring" ref={ring} />}
        <Pic of={INSTRUMENTS[on].picture} />
      </button>
    </div>
  );
}

/* ---- hopscotch ---- */
/** How far along the court each square is: some stand alone and some are side by side. */
const ROW = [0, 1, 2, 2, 3, 4, 4, 5, 6, 6, 7];
const ACROSS = [50, 50, 30, 70, 50, 30, 70, 50, 30, 70, 50];

export function HopStep({ step, done, tell, voice, win }: Props<'hop'>) {
  useOpening(tell, step.say);
  const later = useLater();
  const { from, last, path, answer } = step;
  const [at, setAt] = useState(0);
  const [stand, setStand] = useState(from);
  const [out, setOut] = useState<number[]>([]);
  const rows = ROW[last] + 1;
  const place = (n: number) => vars({ '--along': `${((ROW[n] + 0.5) / rows) * 100}%`, '--across': `${ACROSS[n]}%` });

  function hop(n: number) {
    if (n !== path[at]) {
      buzz();
      if (answer) setOut([...out, n]);
      return voice(step.say);
    }
    setAt(at + 1);
    hit('pot', 0.8, 0.9 + n * 0.09);
    if (answer) {
      // walk there one square at a time, so the counting can be seen
      const way = Math.sign(n - from);
      for (let i = 1; i <= Math.abs(n - from); i++) later(() => { setStand(from + i * way); hit('pot', 0.8, 0.9 + i * 0.12); }, (i - 1) * 330);
      return later(() => win(step.done), Math.abs(n - from) * 330);
    }
    setStand(n);
    if (at + 1 === path.length) win(step.done);
    else voice(hopSay(n));
  }

  return (
    <div className="room-board p-hop">
      <div className="p-court" style={vars({ '--rows': rows })}>
        {Array.from({ length: last }, (_, i) => i + 1).map((n) => (
          <button type="button" key={n} data-n={n} data-right={n === path[at]} style={place(n)} className={`p-square${path.slice(0, at).includes(n) || (!answer && n === from) ? ' is-hopped' : ''}${out.includes(n) ? ' is-out' : ''}`} disabled={done || out.includes(n) || at === path.length} onClick={() => hop(n)}>{n}</button>
        ))}
        <span className="p-hopper" style={place(stand)}><span key={stand}><Pic of={art(done ? 'tobi-happy-up' : 'tobi-happy')} /></span></span>
      </div>
    </div>
  );
}

/* ---- seeds and stones ---- */
export function SowStep({ step, done, tell, voice, win }: Props<'sow'>) {
  useOpening(tell, step.guess ? SOW_GUESS : SOW);
  const later = useLater();
  const { from, guess } = step;
  const n = step.holes.length, cols = n / 2;
  const [holes, setHoles] = useState(step.holes);
  const [hand, setHand] = useState(0);
  const [at, setAt] = useState(from);
  const [sowing, setSowing] = useState(false);
  const end = (from + step.holes[from]) % n;
  const right = guess ? (sowing ? -1 : end) : at;

  function tap(hole: number) {
    if (guess) {
      if (hole !== end) {
        buzz();
        return voice(COUNT_ON);
      }
      setSowing(true);
      chime();
      let now = holes.map((s, i) => (i === from ? 0 : s));
      setHoles(now);
      for (let i = 1; i <= holes[from]; i++) {
        now = now.map((s, j) => (j === (from + i) % n ? s + 1 : s));
        const next = now;
        later(() => { setHoles(next); setAt((from + i) % n); setHand(holes[from] - i); hit('pot', 0.6, 1 + i * 0.1); }, i * 430);
      }
      setHand(holes[from]);
      return later(() => win(SOWN_GUESS), (holes[from] + 1) * 430);
    }
    if (hole !== at) {
      buzz();
      return voice(hand ? NEXT_HOLE : SOW);
    }
    setAt((at + 1) % n);
    if (!hand) {
      setHand(holes[hole]);
      chime();
      return setHoles(holes.map((s, i) => (i === hole ? 0 : s)));
    }
    hit('pot', 0.6, 1 + (step.holes[from] - hand) * 0.12);
    setHoles(holes.map((s, i) => (i === hole ? s + 1 : s)));
    setHand(hand - 1);
    if (hand === 1) win(SOWN);
  }

  return (
    <div className="room-board p-sow">
      <div className={`p-hand${hand ? '' : ' is-empty'}`}><span aria-hidden="true">✋🏾</span><Seeds n={hand} /></div>
      <div className="p-board" style={vars({ '--cols': cols })}>
        <svg className="p-way" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M8 32H92V8H8z" /></svg>
        {holes.map((seeds, i) => (
          <button
            type="button" key={i} data-hole={i} data-right={i === right} aria-label={`A hole with ${seeds} seeds`} disabled={done || sowing}
            className={`p-hole${i === from && (guess ? !sowing : !hand && !done) ? ' is-start' : ''}${(sowing || (hand > 0 && n === 6)) && i === at ? ' is-start' : ''}`}
            style={{ gridArea: i < cols ? `2 / ${i + 1}` : `1 / ${n - i}` }} onClick={() => tap(i)}
          ><Seeds n={seeds} /></button>
        ))}
        <span className="p-turn" aria-hidden="true">↺</span>
      </div>
    </div>
  );
}

const ROWS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
type Stone = 'me' | 'ada' | null;
const lineOf = (stones: Stone[], who: Stone) => ROWS.find((row) => row.every((i) => stones[i] === who));
/** The place that finishes a row for somebody. */
const gapFor = (stones: Stone[], who: Stone) => ROWS.map((row) => (row.filter((i) => stones[i] === who).length === 2 ? row.find((i) => !stones[i]) : undefined)).find((i) => i !== undefined);

export function ThreeStep({ step, done, tell, voice, win }: Props<'three'>) {
  useOpening(tell, THREE);
  const later = useLater();
  const [stones, setStones] = useState<Stone[]>(() => Array(9).fill(null));
  const [waiting, setWaiting] = useState(false);
  /** Aunty Ada plays a little easier after every game she wins, so nobody stays stuck. */
  const [clever, setClever] = useState(step.clever);
  const line = lineOf(stones, 'me') ?? lineOf(stones, 'ada');

  function put(i: number) {
    const mine = stones.map((s, j) => (j === i ? 'me' as const : s));
    setStones(mine);
    hit('pot', 0.7, 1.2);
    if (lineOf(mine, 'me')) return win(THREE_WON);
    const free = mine.flatMap((s, j) => (s ? [] : [j]));
    if (!free.length) return win(THREE_DRAW);
    setWaiting(true);
    voice(MY_TURN);
    later(() => {
      const finish = clever > 1 ? gapFor(mine, 'ada') : undefined;
      const block = clever > 0 ? gapFor(mine, 'me') : undefined;
      const theirs = finish ?? block ?? shuffle(free)[0];
      const next = mine.map((s, j) => (j === theirs ? 'ada' as const : s));
      setStones(next);
      hit('pot', 0.7, 0.8);
      if (!lineOf(next, 'ada')) return setWaiting(false);
      tell(THREE_LOST);
      setClever(Math.max(0, clever - 1));
      later(() => { setStones(Array(9).fill(null)); setWaiting(false); }, 2600);
    }, 900);
  }

  return (
    <div className="room-board p-three">
      <div className="p-sand">
        {stones.map((s, i) => (
          <button type="button" key={i} aria-label={s === 'me' ? 'Your stone' : s ? 'Aunty Ada’s stone' : 'An empty place'} className={line?.includes(i) ? 'is-line' : ''} disabled={done || waiting || Boolean(s)} onClick={() => put(i)}>{s && <i className={`p-stone is-${s}`} />}</button>
        ))}
      </div>
      <div className="p-sides" aria-hidden="true"><span className={waiting || done ? '' : 'is-on'}><i className="p-stone is-me" />You</span><span className={waiting ? 'is-on' : ''}><i className="p-stone is-ada" />Aunty Ada</span></div>
    </div>
  );
}

/* ---- football ---- */
export function KickStep({ step, done, tell, voice, win }: Props<'kick'>) {
  const { kicks } = step;
  useOpening(tell, kicks[0].say);
  const later = useLater();
  const [at, setAt] = useState(0);
  const [aim, setAim] = useState<number | null>(null);
  const kick = kicks[at];
  const n = kick.targets.length, cols = n === 2 ? 2 : kick.targets[0].label || kick.targets[0].color ? 4 : 2;
  const caught = aim !== null && aim !== kick.right;
  const spot = (i: number) => ({ '--x': `${((i % cols) + 0.5) * (100 / cols)}%`, '--y': n === cols ? (cols === 4 ? '32%' : '50%') : i < cols ? '27%' : '73%' });

  function shoot(i: number) {
    setAim(i);
    hit('pot', 1, 0.8);
    if (i !== kick.right) return later(() => { buzz(); voice(KEEPER, kick.say); later(() => setAim(null), 900); }, 420);
    later(() => {
      if (at + 1 === kicks.length) return win(GOAL);
      chime();
      voice(GOAL);
      later(() => { setAim(null); setAt(at + 1); tell(kicks[at + 1].say); }, 1000);
    }, 420);
  }
  return (
    <div className="room-board p-pitch">
      <Dots of={kicks.length} at={done ? kicks.length : at} />
      <div className="p-net">
        {kick.targets.map((t, i) => (
          <button type="button" key={i} data-right={i === kick.right} aria-label={t.label || `Target ${i + 1}`} className="p-target" style={vars({ ...spot(i), '--ring': t.color ?? '#fff' })} disabled={aim !== null || done} onClick={() => shoot(i)}>{t.label}</button>
        ))}
        <span className="p-keeper" style={vars(caught ? spot(aim) : { '--x': '50%', '--y': '66%' })}><Pic of={art(caught ? 'musa-happy-reach' : 'musa-calm')} /></span>
        {aim !== null && <span className="p-flying" style={vars(spot(aim))}><Pic of="fun/soccer_ball.webp" /></span>}
      </div>
      <div className="p-spot">{aim === null && <Pic of="fun/soccer_ball.webp" />}</div>
    </div>
  );
}

/** The ball slides from side to side. Wait for the green part, then kick. */
export function PowerStep({ step, done, tell, voice, win }: Props<'power'>) {
  useOpening(tell, POWER);
  const later = useLater();
  const mark = useRef<HTMLSpanElement>(null);
  const now = useRef(0);
  const [goals, setGoals] = useState(0);
  const [shot, setShot] = useState<'in' | 'out' | null>(null);

  useEffect(() => {
    if (done || shot) return;
    let frame = 0;
    const began = performance.now();
    const tick = () => {
      const t = ((performance.now() - began) / step.speed) % 2;
      now.current = (t < 1 ? t : 2 - t) * 100;
      if (mark.current) mark.current.style.left = `${now.current}%`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [done, shot, step.speed]);

  function kick() {
    const good = Math.abs(now.current - 50) <= step.wide / 2 + 2;
    setShot(good ? 'in' : 'out');
    hit('pot', 1, 0.8);
    later(() => {
      if (!good) {
        buzz();
        voice(TOO_SOON);
        return later(() => setShot(null), 900);
      }
      setGoals(goals + 1);
      if (goals + 1 === step.goals) return win(GOAL, POWER_DONE);
      chime();
      voice(GOAL);
      later(() => setShot(null), 900);
    }, 420);
  }
  return (
    <div className="room-board p-pitch is-power">
      <Dots of={step.goals} at={goals} />
      <div className="p-net">{shot && <span className={`p-flying${shot === 'out' ? ' is-out' : ''}`} style={vars(shot === 'in' ? { '--x': '50%', '--y': '50%' } : { '--x': '96%', '--y': '-12%' })}><Pic of="fun/soccer_ball.webp" /></span>}</div>
      <div className="p-meter"><i style={{ width: `${step.wide}%` }} /><span ref={mark}><Pic of="fun/soccer_ball.webp" /></span></div>
      <button type="button" className="game-button p-kick" disabled={Boolean(shot) || done} onClick={kick}>Kick!</button>
    </div>
  );
}

/* ---- stop and go ---- */
const TUNE: [InstrumentId, number][] = [['drum', 1], ['shekere', 1], ['drum', 1.4], ['gong', 1], ['drum', 1], ['shekere', 1], ['pot', 1.2], ['gong', 1.3]];

export function DanceStep({ step, done, tell, voice, win }: Props<'dance'>) {
  const { steps, turned } = step;
  useOpening(tell, turned ? DANCE_TURNED : DANCE);
  const later = useLater();
  const quiet = useQuiet();
  /** Whether it is time to dance now. */
  const [go, setGo] = useState<boolean | null>(null);
  const [danced, setDanced] = useState(0);
  const stopped = useRef(0);
  const music = go !== null && !done && go !== turned;
  const some = Math.ceil(steps / 3);
  useStart(() => quiet(() => setGo(true)));

  useEffect(() => {
    if (!music) return;
    let i = 0;
    const timer = window.setInterval(() => { const [on, high] = TUNE[i++ % TUNE.length]; hit(on, 0.5, high); }, 240);
    return () => clearInterval(timer);
  }, [music]);

  function tap() {
    if (go === null) return;
    if (!go) {
      // a finger that was already on its way does not count
      if (performance.now() - stopped.current < 550) return;
      buzz();
      return voice(turned ? FROZEN_TURNED : FROZEN);
    }
    const next = danced + 1;
    setDanced(next);
    if (next === steps) return win(DANCE_DONE);
    if (next % some) return;
    setGo(false);
    stopped.current = performance.now();
    later(() => setGo(true), 2600);
  }
  return (
    <div className={`room-board p-dance${music ? ' is-music' : ''}${go === false ? ' is-still' : ''}`}>
      <Dots of={steps} at={danced} />
      <div className="p-floor">
        <span className="p-sound" aria-hidden="true">{music ? '🎵' : '🤫'}</span>
        {['zara', 'tobi', 'ife'].map((who, i) => <span key={who} className={(danced + i) % 2 ? 'is-turned' : ''}><Pic of={art(`${who}-${done ? 'happy-up' : go ? ((danced + i) % 2 ? 'happy-up' : 'happy-reach') : 'calm'}`)} /></span>)}
      </div>
      <button type="button" data-go={go === true} className="game-button p-step" disabled={done || go === null} onPointerDown={tap} onKeyDown={(e) => e.key === ' ' && tap()}>Dance!</button>
    </div>
  );
}

const STOPS = [28, 60, 90];
export function DriveStep({ step, done, tell, voice, win }: Props<'drive'>) {
  useOpening(tell, DRIVE);
  const held = useRef(false);
  const sim = useRef({ at: 0, stop: 0, still: 0, warned: 0, yellow: false });
  const talk = useRef({ voice, win });
  const [view, setView] = useState<{ at: number; stop: number; light: 'red' | 'yellow' | 'green'; moving: boolean }>({ at: 0, stop: 0, light: 'green', moving: false });
  useEffect(() => { talk.current = { voice, win }; });

  useEffect(() => {
    if (done) return;
    const timer = window.setInterval(() => {
      const s = sim.current;
      const next = STOPS[s.stop] ?? 999;
      const red = s.at >= next - 2, near = step.yellow && s.at >= next - 9;
      if (near && !s.yellow) { s.yellow = true; talk.current.voice(YELLOW); }
      const moving = held.current && !red;
      if (moving) s.at += near ? 0.32 : 0.6;
      if (red) {
        // the light only turns green after a proper stop
        s.still = held.current ? 0 : s.still + 50;
        s.warned = held.current ? s.warned + 50 : 0;
        if (s.warned === 700) { buzz(); talk.current.voice(RED_STOP); }
        if (s.warned > 5000) s.warned = 0;
        if (s.still >= 2300) { s.stop++; s.still = 0; chime(); }
      }
      const light = STOPS[s.stop] === next && red ? 'red' : near && !red ? 'yellow' : 'green';
      setView({ at: s.at, stop: s.stop, light, moving });
      if (s.at >= 104) { clearInterval(timer); talk.current.win(DRIVE_DONE); }
    }, 50);
    return () => clearInterval(timer);
  }, [done, step.yellow]);

  const release = () => { held.current = false; };
  const x = (at: number) => `${34 + (at - view.at) * 3}%`;
  return (
    <div className="room-board p-drive" data-light={view.light} data-at={Math.round(view.at)}>
      <Dots of={STOPS.length} at={view.stop} />
      <div className="p-street" style={vars({ '--road': `${-view.at * 3}%` })}>
        {[8, 40, 72, 100].map((at, i) => <span key={at} className="p-side" style={vars({ '--x': x(at + 8) })}><Pic of={['farm/mango-tree.svg', 'farm/hut.webp', 'farm/palm-tree.svg', '🏫'][i]} /></span>)}
        {STOPS.map((at, i) => {
          const light = i === view.stop ? view.light : 'green';
          return (
            <span key={at} className="p-crossing" style={vars({ '--x': x(at + 8) })}>
              <span className="p-lamp" data-light={light}><i /><i /><i /></span>
              {i === view.stop && light === 'red' && <span className="p-children"><Pic of={art(['zara-happy', 'amina-happy', 'ife-happy'][i])} /><Pic of={art('tobi-happy')} /></span>}
            </span>
          );
        })}
        <span className={`p-bus${view.moving ? ' is-moving' : ''}`}><Pic of={art('danfo')} /></span>
      </div>
      <button type="button" className="game-button p-go" disabled={done} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); held.current = true; }} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release} onKeyDown={(e) => { if (e.key === ' ') held.current = true; }} onKeyUp={release} onBlur={release} onContextMenu={(e) => e.preventDefault()}>
        {view.light === 'red' ? '✋🏾 Let go!' : 'Hold to drive'}
      </button>
    </div>
  );
}

export function SaysStep({ step, done, tell, voice, win }: Props<'says'>) {
  const { orders, acts } = step;
  const tricks = orders.some((o) => !o.says);
  useOpening(tell, tricks ? SAYS : SAYS_EASY);
  const later = useLater();
  const quiet = useQuiet();
  const [at, setAt] = useState(-1);
  const [picked, setPicked] = useState<Act | 'wait' | null>(null);
  const order = orders[Math.max(at, 0)];
  const right = order.says ? order.act : 'wait';
  function call(i: number) {
    setPicked(null);
    setAt(i);
    voice(orderSay(orders[i].act, orders[i].says));
  }
  useStart(() => quiet(() => call(0)));

  function pick(what: Act | 'wait') {
    const again = orderSay(order.act, order.says);
    if (what !== right) {
      buzz();
      return voice(order.says ? I_SAID : NOT_SAID, again);
    }
    setPicked(what);
    if (at + 1 === orders.length) return win(SAYS_DONE);
    chime();
    later(() => call(at + 1), 1100);
  }
  const ready = at >= 0 && !picked && !done;
  return (
    <div className="room-board p-says">
      <Dots of={orders.length} at={done ? orders.length : Math.max(at, 0)} />
      <button type="button" className="p-order" aria-label="Hear it again" disabled={!ready} onClick={() => voice(orderSay(order.act, order.says))}>{at < 0 ? '👂🏾 …' : `🔊 ${orderSay(order.act, order.says)}`}</button>
      <div className="p-acts" data-n={acts.length + Number(tricks)}>
        {[...acts, ...(tricks ? ['wait' as const] : [])].map((a) => (
          <button type="button" key={a} data-right={ready && a === right} className={`tile${picked === a ? ' is-right' : ''}${a === 'wait' ? ' is-wait' : ''}`} disabled={!ready} onClick={() => pick(a)}>
            <Pic of={a === 'wait' ? '✋🏾' : ACTS[a].emoji} /><span>{a === 'wait' ? 'Wait' : ACTS[a].label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function FlipStep({ step, done, tell, voice, win }: Props<'flip'>) {
  useOpening(tell, FLIP);
  const { shown } = step;
  const [at, setAt] = useState(0);
  const now = shown[Math.min(at, shown.length - 1)];
  function pick(what: 'sun' | 'moon') {
    if (what === now) {
      buzz();
      return voice(OPPOSITE);
    }
    if (at + 1 === shown.length) return win(FLIP_DONE);
    chime();
    setAt(at + 1);
  }
  const face = { sun: 'farm/sun.webp', moon: 'story/moon.webp' };
  return (
    <div className={`room-board p-flip is-${now}`}>
      <Dots of={shown.length} at={done ? shown.length : at} />
      <div className="p-sky" key={at}><Pic of={face[now]} /></div>
      <div className="p-acts" data-n="2">
        {(['sun', 'moon'] as const).map((what) => <button type="button" key={what} aria-label={what} data-right={what !== now} className="tile" disabled={done} onClick={() => pick(what)}><Pic of={face[what]} /></button>)}
      </div>
    </div>
  );
}
