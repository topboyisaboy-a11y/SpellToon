import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { url } from '../market/url';

type Point = { x: number; y: number };
/** How far (in the 100 x 100 box) a finger may wander from the line. */
const REACH = 13;

function samplePath(d: string): Point[] {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', d);
  const length = path.getTotalLength();
  const count = Math.max(8, Math.round(length / 2));
  return Array.from({ length: count + 1 }, (_, i) => {
    const { x, y } = path.getPointAtLength((length * i) / count);
    return { x, y };
  });
}

interface TraceProps {
  strokes: string[];
  /** Rides along under the finger; without one there is a yellow dot. */
  rider?: string;
  goal?: string;
  /** Outlines and their colours, painted in once every line is traced. */
  fills?: [string, string][];
  done: boolean;
  onDone: () => void;
}

/** Follow the line with a finger. Lifting off never loses what was drawn. */
export default function Trace({ strokes, rider, goal, fills, done, onDone }: TraceProps) {
  const [paths] = useState(() => strokes.map(samplePath));
  const [stroke, setStroke] = useState(0);
  const [reached, setReached] = useState(0);
  const at = useRef({ stroke: 0, reached: 0 });
  const tracing = useRef(false);
  const svg = useRef<SVGSVGElement>(null);
  const helping = useRef(0);

  useEffect(() => () => cancelAnimationFrame(helping.current), []);

  const points = paths[Math.min(stroke, paths.length - 1)];

  function moveTo(next: number) {
    const now = at.current;
    now.reached = next;
    if (next >= paths[now.stroke].length - 1) {
      now.stroke++;
      now.reached = 0;
      tracing.current = false;
      if (now.stroke === paths.length) onDone();
    }
    setStroke(now.stroke);
    setReached(now.reached);
  }

  function follow(event: PointerEvent, starting = false) {
    const box = svg.current;
    const now = at.current;
    if (!box || now.stroke >= paths.length || helping.current) return;
    const rect = box.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    const line = paths[now.stroke];
    const near = (i: number) => Math.hypot(line[i].x - x, line[i].y - y);
    if (starting) {
      if (near(now.reached) > REACH * 1.4) return;
      tracing.current = true;
    }
    if (!tracing.current) return;
    // only look a little way ahead, so a stroke cannot be skipped by cutting across
    let best = now.reached;
    for (let i = now.reached; i <= Math.min(now.reached + 9, line.length - 1); i++) {
      if (near(i) < REACH && near(i) <= near(best)) best = i;
    }
    // fingers often stop just short of the end
    if (best >= line.length - 3) best = line.length - 1;
    if (best > now.reached) moveTo(best);
  }

  /** Draws the next stroke for a child who is stuck or cannot drag. */
  function help() {
    if (helping.current || at.current.stroke >= paths.length) return;
    const mine = at.current.stroke;
    const tick = () => {
      moveTo(Math.min(at.current.reached + 1, paths[mine].length - 1));
      helping.current = at.current.stroke === mine ? requestAnimationFrame(tick) : 0;
    };
    helping.current = requestAnimationFrame(tick);
  }

  const drawn = (line: Point[], count: number) => line.slice(0, count + 1).map((p) => `${p.x},${p.y}`).join(' ');
  const start = points[Math.min(reached, points.length - 1)];
  const last = paths[paths.length - 1].at(-1)!;
  const dot = done ? last : start;
  const ahead = points[Math.min(reached + 5, points.length - 1)];
  const angle = (Math.atan2(ahead.y - start.y, ahead.x - start.x) * 180) / Math.PI;

  return (
    <div className="trace">
      <svg
        ref={svg}
        className="trace-pad"
        viewBox="0 0 100 100"
        role="img"
        aria-label="Tracing board"
        data-stroke={stroke}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          follow(event, true);
        }}
        onPointerMove={(event) => follow(event)}
        onPointerUp={() => (tracing.current = false)}
        onPointerCancel={() => (tracing.current = false)}
      >
        {done && fills?.map(([d, color]) => <path key={d} d={d} className="trace-fill" style={{ fill: color }} />)}
        {!(done && fills?.length) && strokes.map((d) => <path key={d} d={d} className="trace-road" />)}
        {!(done && fills?.length) && strokes.map((d) => <path key={d} d={d} className="trace-dashes" />)}
        {paths.map((line, i) => (i < stroke || (i === stroke && reached > 0)) && (
          <polyline key={strokes[i]} points={drawn(line, i < stroke ? line.length : reached)} className="trace-ink" />
        ))}
        {goal && <text x={last.x} y={last.y} className="trace-goal">{goal}</text>}
        {rider?.includes('.') ? (
          <image href={url(rider)} x={dot.x - 12} y={dot.y - 12} width="24" height="24" />
        ) : rider ? (
          <text x={dot.x} y={dot.y} className="trace-rider">{rider}</text>
        ) : !done && (
          <g transform={`translate(${dot.x} ${dot.y})`} className="trace-dot">
            <circle r="7.5" />
            <path d="M-2.5-3L2.5 0L-2.5 3" transform={`rotate(${angle})`} />
          </g>
        )}
      </svg>
      {!done && <button type="button" className="trace-help" onClick={help}>👆🏾 Show me</button>}
    </div>
  );
}
