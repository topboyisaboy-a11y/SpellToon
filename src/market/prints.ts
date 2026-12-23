// The cloths: a shape, and three colours (ground, shape, middle). Things.tsx draws them.
export type Motif = 'rings' | 'leaves' | 'diamonds' | 'flowers' | 'waves' | 'fans' | 'suns' | 'checks';
export type Colours = [string, string, string];
export interface Print { motif: Motif; colours: Colours }
export const PRINTS: Print[] = [
  { motif: 'rings', colours: ['#ffc62e', '#1a5fb4', '#ffffff'] },
  { motif: 'leaves', colours: ['#f47745', '#0f6b46', '#ffe08a'] },
  { motif: 'diamonds', colours: ['#c4e8f7', '#c42a6b', '#ffc62e'] },
  { motif: 'suns', colours: ['#173f8a', '#ffc62e', '#e8402f'] },
  { motif: 'flowers', colours: ['#16a56b', '#ffffff', '#e8402f'] },
  { motif: 'waves', colours: ['#fff0c9', '#7a2f9b', '#f47745'] },
  { motif: 'fans', colours: ['#8d1f3d', '#ffc62e', '#6fd0e8'] },
  { motif: 'checks', colours: ['#ffffff', '#0e3b5c', '#e8402f'] },
];
/** What a child can choose from when making a cloth. */
export const SHAPES: Motif[] = ['rings', 'leaves', 'suns', 'flowers'];
export const PAINTS: Colours[] = [['#ffc62e', '#1a5fb4', '#ffffff'], ['#e8402f', '#ffffff', '#ffc62e'], ['#16a56b', '#ffe08a', '#8d1f3d'], ['#7a2f9b', '#ffc62e', '#f7a8cf']];
