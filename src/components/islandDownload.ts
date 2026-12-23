import { FileLoader } from 'three';

// Byte-level progress for the big island model. drei's useProgress only counts
// whole files, so with one large file the bar would sit at 0% and then jump.
// three's FileLoader shares one request per URL, so listening here does not
// download the model a second time: useGLTF attaches to the same request.
export const ISLAND_URL = '/models/spelltune_island.glb';

let fraction = 0; // 0..1, or -1 when the server sends no size
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());

let started = false;
export function trackIslandDownload() {
  if (started) return;
  started = true;
  new FileLoader()
    .setResponseType('arraybuffer')
    .load(
      ISLAND_URL,
      () => {
        fraction = 1;
        emit();
      },
      (e) => {
        fraction = e.lengthComputable && e.total > 0 ? e.loaded / e.total : -1;
        emit();
      },
      () => {
        fraction = 1;
        emit();
      },
    );
}

export function subscribeIslandBytes(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export const getIslandBytes = () => fraction;
