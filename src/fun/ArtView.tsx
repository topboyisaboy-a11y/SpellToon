// Draws a child's picture: a coloured page, or lines, stamps and splashes on paper.
import { memo } from 'react';
import { url } from '../market/url';
import { PAGES, PAINTS } from './art';
import type { PaintId } from './art';
import { STAMPS } from './gallery';
import type { Art, Mark } from './gallery';

const RAINBOW = ['#e2362c', '#f6892b', '#ffd21f', '#2fa84f', '#2f7fe0', '#8b4fc4'];
/** Splashes of paint, about 20 wide, around the middle. */
const SPLAT = 'M-6-9q3-6 8-3q7-3 7 4q6 4 1 9q0 8-7 6q-5 6-9 0q-8 1-6-6q-6-6 1-9q0-2 5-1zM11-10a2 2 0 1 0 .1 0M-13 6a2.500 2.500 0 1 0 .1 0M8 11a1.600 1.600 0 1 0 .1 0M-10-12a1.500 1.500 0 1 0 .1 0';

/** Splashes use lighter paints, so that two of them make a clear new colour and not mud. */
const SPLASH: Partial<Record<PaintId, string>> = { yellow: '#ffe433', pink: '#ff7fbd', 'light blue': '#55cdf8', red: '#ff6a5a', blue: '#5b97ff', green: '#63d67c' };

function Line({ mark }: { mark: Extract<Mark, { on: 'line' }> }) {
  const { dots, size, paint } = mark;
  const common = { fill: 'none', strokeWidth: size, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  // a single tap leaves a dot
  const all = dots.length === 2 ? [...dots, dots[0] + 0.01, dots[1]] : dots;
  if (paint !== 'rainbow') return <polyline points={all.join(' ')} stroke={PAINTS[paint]} {...common} />;
  const parts = Math.ceil((all.length / 2 - 1) / 3);
  return <>{Array.from({ length: parts }, (_, i) => <polyline key={i} points={all.slice(i * 6, i * 6 + 8).join(' ')} stroke={RAINBOW[i % 6]} {...common} />)}</>;
}

const One = memo(({ mark }: { mark: Mark }) => {
  if (mark.on === 'line') return <Line mark={mark} />;
  if (mark.on === 'stamp') return <image href={url(STAMPS[mark.stamp])} x={mark.x - 11} y={mark.y - 11} width="22" height="22" />;
  return <path className="p-splat" d={SPLAT} fill={SPLASH[mark.paint]} transform={`translate(${mark.x} ${mark.y}) rotate(${mark.turn}) scale(${mark.r})`} />;
});
One.displayName = 'Mark';

export const Marks = ({ marks, mirror }: { marks: Mark[]; mirror?: boolean }) => (
  <>
    {marks.map((mark, i) => <One key={i} mark={mark} />)}
    {mirror && <g transform="translate(160) scale(-1 1)">{marks.map((mark, i) => <One key={i} mark={mark} />)}</g>}
  </>
);

export function ArtView({ art }: { art: Art }) {
  if (art.of === 'page') {
    const page = PAGES[art.page];
    return (
      <svg className="p-art" viewBox="0 0 120 90" role="img" aria-label={`My ${page.name}`}>
        {page.areas.map((area, i) => <path key={i} className="p-area" d={area.d} fill={PAINTS[art.paints[i] ?? 'white']} />)}
        <path className="p-lines" d={page.lines} />
      </svg>
    );
  }
  return (
    <svg className="p-art" viewBox="0 0 160 120" role="img" aria-label="My drawing">
      <rect width="160" height="120" fill="#fff" />
      {art.begin && <path className="p-begin" d={art.begin} />}
      <Marks marks={art.marks} mirror={art.mirror} />
    </svg>
  );
}
