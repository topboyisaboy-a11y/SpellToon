import { PerspectiveCamera, Vector3 } from 'three';

export const FOV = 32;
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Nearest distance along `dir` from which every point fits. Limits are in screen units, -1 to 1. */
export function fitDistance(
  points: Vector3[],
  centre: Vector3,
  dir: Vector3,
  aspect: number,
  limits: { side: number; top: number; bottom: number; /** the most of the screen's height it may take, 2 being all */ high?: number },
) {
  const cam = new PerspectiveCamera(FOV, aspect, 0.1, 400);
  const v = new Vector3();
  let near = 6;
  let far = 200;
  for (let i = 0; i < 22; i++) {
    const d = (near + far) / 2;
    cam.position.copy(centre).addScaledVector(dir, d);
    cam.lookAt(centre);
    cam.updateMatrixWorld();
    let low = Infinity;
    let up = -Infinity;
    const fits = points.every((p) => {
      v.copy(p).project(cam);
      low = Math.min(low, v.y);
      up = Math.max(up, v.y);
      return Math.abs(v.x) < limits.side && v.y < limits.top && v.y > limits.bottom;
    });
    if (fits && up - low < (limits.high ?? Infinity)) far = d;
    else near = d;
  }
  return far;
}
