// Where each landmark stands on the island. Same projection as
// art/island/build_island.py: 1.7 units per degree, north is -Z.
export const fromMap = (lon: number, lat: number): [number, number] => [
  (lon - 8.65) * 1.7,
  -(lat - 9.1) * 1.7,
];

export const PLACE_SPOTS: Record<string, [number, number]> = {
  knowledge: fromMap(7.55, 9.45),
  market: fromMap(4.25, 7.95),
  safari: fromMap(11.55, 10.9),
  farm: fromMap(8.35, 6.75),
  story: fromMap(8.75, 11.95),
  fun: fromMap(5.35, 11.85),
  cinema: fromMap(9.75, 9.58),
};
