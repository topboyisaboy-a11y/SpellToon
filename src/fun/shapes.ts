// The shapes of Shape Puzzles, and the pictures that children build from them.
export type ShapeId = 'circle' | 'square' | 'triangle' | 'rectangle' | 'star' | 'heart' | 'diamond' | 'pentagon' | 'hexagon' | 'oval';
export const SHAPES: Record<ShapeId, { name: string; many: string; fact: string; color: string }> = {
  circle: { name: 'circle', many: 'circles', fact: 'This is a circle. It is round, and it can roll.', color: '#e2483c' },
  square: { name: 'square', many: 'squares', fact: 'This is a square. Its four sides are the same.', color: '#2f8fe0' },
  triangle: { name: 'triangle', many: 'triangles', fact: 'This is a triangle. It has three sides.', color: '#2fae57' },
  rectangle: { name: 'rectangle', many: 'rectangles', fact: 'This is a rectangle. A door is a rectangle too.', color: '#f28c28' },
  star: { name: 'star', many: 'stars', fact: 'This is a star. It has five points.', color: '#ffc933' },
  heart: { name: 'heart', many: 'hearts', fact: 'This is a heart. It is the shape of love.', color: '#f0527d' },
  diamond: { name: 'diamond', many: 'diamonds', fact: 'This is a diamond. A kite can look like this.', color: '#9675d8' },
  pentagon: { name: 'pentagon', many: 'pentagons', fact: 'This is a pentagon. It has five sides.', color: '#1aa6a6' },
  hexagon: { name: 'hexagon', many: 'hexagons', fact: 'This is a hexagon. It has six sides.', color: '#f2b632' },
  oval: { name: 'oval', many: 'ovals', fact: 'This is an oval. It is shaped like an egg.', color: '#7ac943' },
};
export const shapePic = (id: ShapeId) => `fun/shape-${id}.svg`;

/** The outline of a shape inside a box of w by h, as an SVG path. */
export function outline(id: ShapeId, w: number, h: number): string {
  const poly = (points: number[][]) => `M${points.map(([x, y]) => `${(x * w).toFixed(2)} ${(y * h).toFixed(2)}`).join('L')}Z`;
  const ring = (sides: number) => Array.from({ length: sides }, (_, i) => { const a = (i / sides) * 2 * Math.PI - Math.PI / 2; return [0.5 + Math.cos(a) / 2, 0.5 + Math.sin(a) / 2]; });
  switch (id) {
    case 'circle': case 'oval': return `M0 ${h / 2}A${w / 2} ${h / 2} 0 1 1 ${w} ${h / 2}A${w / 2} ${h / 2} 0 1 1 0 ${h / 2}Z`;
    case 'square': case 'rectangle': return `M0 0H${w}V${h}H0Z`;
    case 'triangle': return poly([[0.5, 0], [1, 1], [0, 1]]);
    case 'diamond': return poly([[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]]);
    case 'pentagon': return poly(ring(5));
    case 'hexagon': return poly(ring(6));
    case 'star': return poly(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 2 * Math.PI - Math.PI / 2, r = i % 2 ? 0.21 : 0.5; return [0.5 + Math.cos(a) * r, 0.53 + Math.sin(a) * r]; }));
    case 'heart': return `M${w / 2} ${h}C${-w * 0.25} ${h * 0.5} ${w * 0.08} ${-h * 0.2} ${w / 2} ${h * 0.24}C${w * 0.92} ${-h * 0.2} ${w * 1.25} ${h * 0.5} ${w / 2} ${h}Z`;
  }
}

/** One part of a picture. The picture is 120 wide and 90 high; x and y are its top left corner. */
export interface ShapePart { shape: ShapeId; x: number; y: number; w: number; h: number; color: string }
const part = (shape: ShapeId, x: number, y: number, w: number, h: number, color: string): ShapePart => ({ shape, x, y, w, h, color });
const R = '#e2483c', Y = '#ffc933', G = '#118a4e', B = '#2f8fe0', W = '#ffffff', P = '#9675d8', O = '#f28c28', N = '#8a5a33', S = '#bfe6fb';
export type ModelId = 'house' | 'flag' | 'icecream' | 'fish' | 'danfo' | 'boat' | 'kite' | 'tree' | 'rocket' | 'robot' | 'castle' | 'train';
export const MODELS: Record<ModelId, { name: string; parts: ShapePart[] }> = {
  house: { name: 'house', parts: [part('square', 37, 40, 46, 46, Y), part('triangle', 28, 6, 64, 34, R), part('rectangle', 53, 60, 14, 26, N)] },
  flag: { name: 'flag of Nigeria', parts: [part('rectangle', 15, 14, 30, 60, G), part('rectangle', 45, 14, 30, 60, W), part('rectangle', 75, 14, 30, 60, G)] },
  icecream: { name: 'big ice cream', parts: [part('circle', 40, 22, 40, 40, '#f79ac0'), part('circle', 52, 8, 16, 16, R), part('diamond', 40, 48, 40, 40, O)] },
  fish: { name: 'fish', parts: [part('oval', 22, 24, 62, 42, O), part('triangle', 78, 26, 30, 38, Y), part('circle', 34, 36, 9, 9, W)] },
  danfo: { name: 'yellow bus', parts: [part('rectangle', 10, 20, 100, 48, Y), part('square', 20, 28, 18, 18, S), part('square', 51, 28, 18, 18, S), part('square', 82, 28, 18, 18, S), part('circle', 24, 58, 22, 22, '#3a4652'), part('circle', 74, 58, 22, 22, '#3a4652')] },
  boat: { name: 'boat', parts: [part('triangle', 58, 6, 40, 48, W), part('triangle', 28, 20, 26, 34, Y), part('rectangle', 18, 58, 84, 18, R), part('rectangle', 54, 4, 4, 54, N)] },
  kite: { name: 'kite', parts: [part('diamond', 34, 2, 52, 60, R), part('circle', 53, 25, 14, 14, Y), part('triangle', 50, 62, 20, 12, B), part('triangle', 50, 76, 20, 12, G)] },
  tree: { name: 'mango tree', parts: [part('rectangle', 53, 48, 14, 38, N), part('circle', 24, 22, 36, 36, '#2fae57'), part('circle', 60, 22, 36, 36, '#2fae57'), part('circle', 41, 3, 38, 38, '#25994a'), part('oval', 34, 36, 11, 14, O), part('oval', 74, 36, 11, 14, O)] },
  rocket: { name: 'rocket', parts: [part('rectangle', 45, 26, 30, 46, W), part('triangle', 45, 2, 30, 24, R), part('circle', 52, 34, 16, 16, B), part('triangle', 25, 52, 20, 20, O), part('triangle', 75, 52, 20, 20, O), part('diamond', 52, 72, 16, 18, Y)] },
  robot: { name: 'robot', parts: [part('square', 42, 4, 32, 32, B), part('circle', 48, 13, 8, 8, Y), part('circle', 60, 13, 8, 8, Y), part('rectangle', 36, 38, 44, 30, '#8fa3b5'), part('heart', 50, 45, 16, 15, R), part('square', 24, 42, 12, 12, O), part('square', 80, 42, 12, 12, O), part('rectangle', 42, 70, 10, 17, P), part('rectangle', 64, 70, 10, 17, P)] },
  castle: { name: 'palace', parts: [part('rectangle', 12, 32, 22, 54, O), part('rectangle', 86, 32, 22, 54, O), part('triangle', 10, 8, 26, 24, R), part('triangle', 84, 8, 26, 24, R), part('square', 40, 46, 40, 40, Y), part('triangle', 40, 18, 40, 28, P), part('rectangle', 53, 62, 14, 24, N)] },
  train: { name: 'train', parts: [part('square', 12, 20, 40, 40, B), part('square', 22, 27, 18, 18, S), part('rectangle', 52, 36, 48, 24, R), part('rectangle', 82, 14, 10, 22, '#3a4652'), part('circle', 16, 60, 22, 22, '#3a4652'), part('circle', 48, 60, 22, 22, '#3a4652'), part('circle', 80, 60, 22, 22, '#3a4652'), part('triangle', 100, 42, 14, 18, Y)] },
};
