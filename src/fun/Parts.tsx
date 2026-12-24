// Small drawings that several games of Fun Park share.
import { vars } from '../farm/touch';
import { Pic } from '../market/Parts';
import type { StepActions } from '../school/Lesson';
import type { FunStep } from './content';
import { MODELS, outline } from './shapes';
import type { ModelId, ShapePart } from './shapes';

export type Props<K extends FunStep['kind']> = StepActions & { step: Extract<FunStep, { kind: K }> };

export const Seeds = ({ n }: { n: number }) => (
  <span className="p-seeds" style={vars({ '--cols': Math.max(2, Math.ceil(Math.sqrt(n))) })} aria-hidden="true">{Array.from({ length: n }, (_, i) => <i key={i} />)}</span>
);

/** One half of a picture. */
export const Half = ({ of, side }: { of: string; side: 'left' | 'right' }) => <span className={`p-half is-${side}`}><Pic of={of} /></span>;

export const Shape = ({ part, className }: { part: ShapePart; className?: string }) => (
  <path className={className} transform={`translate(${part.x} ${part.y})`} d={outline(part.shape, part.w, part.h)} fill={part.color} />
);

/** A picture made of shapes. Shapes that are not there yet are only dashes. */
export const Model = ({ id, has = () => true }: { id: ModelId; has?: (part: number) => boolean }) => (
  <svg className="p-model" viewBox="-2 -2 124 94" aria-hidden="true">{MODELS[id].parts.map((part, i) => <Shape key={i} part={part} className={has(i) ? undefined : 'is-gap'} />)}</svg>
);

/** How far a game with several goes has come. */
export const Dots = ({ of, at }: { of: number; at: number }) => (
  <div className="p-dots" role="img" aria-label={`${at} of ${of}`}>{Array.from({ length: of }, (_, i) => <i key={i} className={i < at ? 'is-on' : ''} />)}</div>
);
