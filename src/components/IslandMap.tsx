import { Suspense, useEffect, useMemo, useRef } from 'react';
import type { ComponentRef, RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import { MathUtils, Mesh, PerspectiveCamera, Vector3 } from 'three';
import type { Object3D } from 'three';
import { ISLAND_URL } from './islandDownload';
import { PLACE_SPOTS, fromMap } from './islandPlaces';
import { FOV, calm, fitDistance } from './framing';
import Sea from './Sea';
import ToyLights from './ToyLights';
import { useTap } from './useTap';
import PlaceName from '../places/PlaceName';
import './IslandMap.css';

export type MapPlace = { id: string; name: string };

/** Small maps: long names go on two lines there so that neighbours do not collide. The same screens as in IslandMap.css. */
const SMALL = '(max-width: 650px), (max-height: 500px) and (orientation: landscape)';

type Props = {
  places: MapPlace[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  /** Change this number to fly back to the whole island. */
  homeSignal: number;
  /** False while the opening covers the map. Then the camera swoops in. */
  arrived: boolean;
  /** Where today's trip goes next. */
  nextId?: string;
};

/** Screen position of each landmark, refreshed every frame for tap picking. */
type Spot = { x: number; y: number; r: number; /** the top of the landmark */ top: number };
type Shared = {
  spots: Record<string, Spot>;
  labels: Record<string, HTMLButtonElement | null>;
  hover: string | null;
};
type Controls = ComponentRef<typeof OrbitControls>;

const PLAZA_Y = 0.4;
const CENTRE = new Vector3(0.1, 0, 0);
/** How high each landmark is; the others are about 3. */
const ROOF: Record<string, number> = { market: 2.2, farm: 2.4, fun: 3.8, knowledge: 3.6 };

// Outermost points of the country (and the tallest landmarks), used to frame it
const FRAME = [
  ...([[2.6, 6.2], [2.6, 9], [3.5, 11.9], [4.1, 13.6], [6.2, 4.1], [9.6, 5.9], [11.4, 6.3], [13.7, 10.9], [14.8, 11.6], [13.7, 13.8], [8, 13.4]] as const)
    .map(([lon, lat]) => { const [x, z] = fromMap(lon, lat); return new Vector3(x, 0, z); }),
  new Vector3(PLACE_SPOTS.fun[0], 3.2, PLACE_SPOTS.fun[1]),
  new Vector3(PLACE_SPOTS.story[0], 3, PLACE_SPOTS.story[1]),
];

/** Where the camera stands and looks, so that the whole island fills the part of the screen that is free. */
function overview(width: number, height: number) {
  const portrait = width < height;
  const lift = MathUtils.degToRad(portrait ? 62 : 54);
  const dir = new Vector3(0, Math.sin(lift), Math.cos(lift));
  // keep clear of the buttons above, and of today's trip and the bar below
  const top = 1 - (2 * Math.min(portrait ? 104 : 84, height * 0.2)) / height;
  const bottom = -1 + (2 * Math.min(portrait ? 214 : 84, height * (portrait ? 0.28 : 0.18))) / height;
  const target = CENTRE.clone();
  const camera = new PerspectiveCamera(FOV, width / height, 0.1, 400);
  let distance = 0;
  const card = portrait ? 0 : width >= 900 ? 150 : height <= 500 ? 70 : 0; // today's trip stands on the left
  // slide the view until the island is in the middle of that part
  for (let i = 0; i < 6; i++) {
    distance = fitDistance(FRAME, target, dir, width / height, { side: 0.95 - card / width, top: 1, bottom: -1, high: top - bottom });
    camera.position.copy(target).addScaledVector(dir, distance);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    const ys = FRAME.map((p) => p.clone().project(camera).y);
    const off = (Math.max(...ys) + Math.min(...ys)) / 2 - (top + bottom) / 2;
    target.z -= (off * distance * Math.tan(MathUtils.degToRad(FOV / 2))) / Math.sin(lift);
  }
  target.x -= (card / height) * distance * Math.tan(MathUtils.degToRad(FOV / 2));
  return { target, position: target.clone().addScaledVector(dir, distance), distance };
}

function IslandModel({ selectedId, shared }: { selectedId: string | null; shared: RefObject<Shared> }) {
  const { scene } = useGLTF(ISLAND_URL);
  const parts = useRef<Record<string, Object3D>>({});
  const popped = useRef<{ id: string | null; at: number }>({ id: null, at: 0 });

  useEffect(() => {
    const found: Record<string, Object3D> = {};
    scene.traverse((o) => {
      if (o.name) found[o.name] = o;
      if (o instanceof Mesh) {
        const sky = /^(Cloud|Balloon)/.test(o.name);
        o.castShadow = !sky && o.name !== 'Water';
        o.receiveShadow = !sky;
      }
    });
    parts.current = found;
  }, [scene]);

  useFrame(({ clock }, delta) => {
    const p = parts.current;
    const t = clock.elapsedTime;
    if (popped.current.id !== selectedId) popped.current = { id: selectedId, at: t };
    const still = calm();

    for (const id of Object.keys(PLACE_SPOTS)) {
      const o = p[`P_LM_${id}`];
      if (!o) continue;
      const on = selectedId === id;
      const goal = on ? 1.14 : shared.current.hover === id ? 1.06 : 1;
      const s = MathUtils.damp(o.scale.x, goal, 12, delta);
      o.scale.setScalar(s);
      // a springy squash answers the tap
      const since = t - popped.current.at;
      if (on && !still && since < 0.7) {
        o.scale.y = s * (1 + Math.sin(since * 22) * 0.12 * (1 - since / 0.7));
      }
    }
    if (still) return;

    if (p.P_FerrisWheel) p.P_FerrisWheel.rotation.z = -t * 0.35;
    for (let i = 0; i < 8; i++) {
      const c = p[`P_Cabin${i}`];
      if (c) c.rotation.z = t * 0.35;
    }
    const bob = (name: string, axis: 'x' | 'y', size: number, speed: number, phase = 0) => {
      const o = p[name];
      if (!o) return;
      const base = (o.userData.home ??= o.position.clone()) as Vector3;
      o.position[axis] = base[axis] + Math.sin(t * speed + phase) * size;
    };
    bob('P_Balloon', 'y', 0.25, 0.7);
    bob('P_Boat', 'y', 0.05, 1.6);
    bob('P_Boat', 'x', 0.7, 0.22);
    bob('P_Cloud0', 'x', 0.8, 0.12);
    bob('P_Cloud1', 'x', 0.8, 0.1, 2);
    bob('P_Cloud2', 'x', 0.6, 0.14, 4);
  });

  return <primitive object={scene} />;
}

/** Keeps the island framed, flies to the chosen place and stops it being dragged off screen. */
const SWOOP = 2.6; // seconds

function CameraRig({ selectedId, homeSignal, arrived }: { selectedId: string | null; homeSignal: number; arrived: boolean }) {
  const controls = useRef<Controls>(null);
  const flight = useRef<{ position: Vector3; target: Vector3 } | null>(null);
  const explored = useRef(false);
  const swoop = useRef(arrived || calm() ? 1 : 0); // 0 where the camera starts, 1 when it has landed
  const lastPick = useRef<string | null>(null);
  const lastSignal = useRef(homeSignal);
  const size = useThree((s) => s.size);
  const get = useThree((s) => s.get);
  const home = useMemo(() => overview(size.width, size.height), [size.width, size.height]);

  // reframe on resize or rotation, but never undo what the child has done
  useEffect(() => {
    const c = controls.current;
    if (!c || explored.current || lastPick.current) return;
    if (swoop.current < 1) return;
    get().camera.position.copy(home.position);
    c.target.copy(home.target);
    c.update();
  }, [home, get]);

  useEffect(() => {
    const c = controls.current;
    if (!c || (lastPick.current === selectedId && lastSignal.current === homeSignal)) return;
    lastPick.current = selectedId;
    lastSignal.current = homeSignal;
    if (selectedId) {
      const [x, z] = PLACE_SPOTS[selectedId];
      // aim a little in front, so the place sits above the card
      const target = new Vector3(x, 0.4, z + 1.3);
      const dir = get().camera.position.clone().sub(c.target).normalize();
      flight.current = { target, position: target.clone().addScaledVector(dir, home.distance * 0.5) };
    } else {
      explored.current = false;
      flight.current = { target: home.target.clone(), position: home.position.clone() };
    }
  }, [selectedId, homeSignal, home, get]);

  useFrame(({ camera }, delta) => {
    const c = controls.current;
    const f = flight.current;
    if (!c) return;
    c.enabled = swoop.current >= 1;
    if (!c.enabled) {
      // from low over the coast, as in the opening picture, round and up to the whole island
      if (arrived) swoop.current = Math.min(1, swoop.current + Math.min(delta, 0.1) / SWOOP);
      const k = 1 - (1 - swoop.current) ** 3;
      const end = home.position.clone().sub(home.target);
      const lift = MathUtils.lerp(0.42, Math.asin(end.y / home.distance), k);
      const turn = MathUtils.lerp(-0.85, 0, k);
      const far = home.distance * MathUtils.lerp(0.52, 1, k);
      c.target.copy(home.target);
      camera.position.set(Math.sin(turn) * Math.cos(lift), Math.sin(lift), Math.cos(turn) * Math.cos(lift)).multiplyScalar(far).add(home.target);
      camera.lookAt(home.target);
      return;
    }
    if (f) {
      const k = calm() ? 1 : 1 - Math.exp(-5 * Math.min(delta, 0.05));
      camera.position.lerp(f.position, k);
      c.target.lerp(f.target, k);
      if (camera.position.distanceTo(f.position) < 0.03) flight.current = null;
    }
    // the point being looked at always stays over the island
    const x = MathUtils.clamp(c.target.x, -8, 8);
    const y = MathUtils.clamp(c.target.y, 0, 1);
    const z = MathUtils.clamp(c.target.z, -6, 6.5);
    camera.position.x += x - c.target.x;
    camera.position.y += y - c.target.y;
    camera.position.z += z - c.target.z;
    c.target.set(x, y, z);
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      onStart={() => {
        flight.current = null;
        explored.current = true;
      }}
      screenSpacePanning={false}
      minDistance={home.distance * 0.3}
      maxDistance={home.distance * 1.15}
      minPolarAngle={0.15}
      maxPolarAngle={1.2}
      // enough turn to look around, never so much that the map is backwards
      minAzimuthAngle={-1.1}
      maxAzimuthAngle={1.1}
      rotateSpeed={0.55}
      zoomSpeed={0.9}
      enableDamping
      dampingFactor={0.1}
    />
  );
}

/** Pins the HTML name labels to the landmarks and records where each one is on screen. */
function LabelTracker({ onTrack, onDone }: { onTrack: (id: string, spot: Spot, labelX: number, labelY: number) => void; onDone: () => void }) {
  const v = useRef(new Vector3());
  useFrame(({ camera, size }) => {
    const p = v.current;
    const toScreen = () => {
      p.project(camera);
      return [((p.x + 1) / 2) * size.width, ((1 - p.y) / 2) * size.height];
    };
    for (const [id, [x, z]] of Object.entries(PLACE_SPOTS)) {
      p.set(x, PLAZA_Y + 0.7, z);
      const dist = p.distanceTo(camera.position);
      const [sx, sy] = toScreen();
      const fov = (camera as PerspectiveCamera).fov;
      const r = (1.75 / (dist * Math.tan(MathUtils.degToRad(fov / 2)))) * (size.height / 2);
      p.set(x, ROOF[id] ?? 3, z);
      const [, top] = toScreen();
      // a nameplate at the foot of the landmark, on the side facing the camera
      const dx = camera.position.x - x;
      const dz = camera.position.z - z;
      const len = Math.hypot(dx, dz) || 1;
      p.set(x + (dx / len) * 1.75, PLAZA_Y, z + (dz / len) * 1.75);
      const [lx, ly] = toScreen();
      onTrack(id, { x: sx, y: sy, r, top }, lx, ly);
    }
    onDone();
  }, -1);
  return null;
}

export default function IslandMap({ places, selectedId, onSelect, homeSignal, arrived, nextId }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const arrow = useRef<HTMLDivElement>(null); // points at where the trip goes next
  const shared = useRef<Shared>({ spots: {}, labels: {}, hover: null });

  const names = useRef<{ el: HTMLButtonElement; x: number; y: number; w: number; h: number }[]>([]);
  function track(id: string, spot: Spot, x: number, y: number) {
    shared.current.spots[id] = spot;
    const el = shared.current.labels[id];
    if (el) names.current.push({ el, x, y, w: el.offsetWidth, h: el.offsetHeight });
  }
  /** Moves names that would touch a little apart, then puts them all in place. */
  function placeNames() {
    const all = names.current;
    for (let pass = 0; pass < 8; pass++) {
      all.forEach((a, i) => all.slice(i + 1).forEach((b) => {
        const over = (a.w + b.w) / 2 + 5 - Math.abs(a.x - b.x);
        const down = (a.h + b.h) / 2 + 6 - Math.abs(a.y - b.y);
        if (over <= 0 || down <= 0) return;
        const axis = over < down ? 'x' : 'y';
        const move = (Math.min(over, down) / 2) * (a[axis] < b[axis] ? -1 : 1);
        a[axis] += move;
        b[axis] -= move;
      }));
    }
    for (const { el, x, y } of all) el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -30%)`;
    names.current = [];
    const spot = nextId && shared.current.spots[nextId];
    const pointer = arrow.current?.firstElementChild as HTMLElement | null;
    if (!spot || !pointer) return;
    // over the landmark, but never on top of another place's name
    const [half, tall] = [pointer.offsetWidth / 2, pointer.offsetHeight + 16];
    let tip = spot.top;
    for (const { x, y, w, h } of all) if (Math.abs(x - spot.x) < w / 2 + half && y - h * 0.3 < tip && y + h * 0.7 > tip - tall) tip = y + h * 0.7 + tall;
    arrow.current!.style.transform = `translate(${spot.x.toFixed(1)}px, ${Math.min(tip, spot.y).toFixed(1)}px)`;
  }

  /** The place under a point: its label first, then the nearest landmark within reach. */
  function placeAt(clientX: number, clientY: number, reach: number) {
    const { spots, labels } = shared.current;
    for (const { id } of places) {
      const r = labels[id]?.getBoundingClientRect();
      if (r && clientX > r.left - 6 && clientX < r.right + 6 && clientY > r.top - 6 && clientY < r.bottom + 6) return id;
    }
    const b = box.current?.getBoundingClientRect();
    if (!b) return null;
    let best: string | null = null;
    let bestD = Infinity;
    for (const { id } of places) {
      const s = spots[id];
      if (!s) continue;
      const d = Math.hypot(clientX - b.left - s.x, clientY - b.top - s.y);
      if (d < Math.max(s.r, reach) && d < bestD) {
        best = id;
        bestD = d;
      }
    }
    return best;
  }

  const taps = useTap((x, y, pointerType) => onSelect(placeAt(x, y, pointerType === 'mouse' ? 0 : 30)));

  return (
    <div
      className="island-map"
      ref={box}
      {...taps}
      onPointerMove={(e) => {
        if (taps.onPointerMove(e) || e.pointerType !== 'mouse') return;
        const id = placeAt(e.clientX, e.clientY, 0);
        shared.current.hover = id;
        if (box.current) box.current.style.cursor = id ? 'pointer' : 'grab';
      }}
      onPointerLeave={() => {
        shared.current.hover = null;
      }}
    >
      <Canvas frameloop={arrived ? 'always' : 'demand'} shadows="percentage" flat dpr={[1, 1.75]} camera={{ position: [0, 34, 26], fov: FOV, near: 1, far: 200 }} gl={{ antialias: true, alpha: true }}>
        <ToyLights reach={13} />
        <Sea />
        <Suspense fallback={null}>
          <IslandModel selectedId={selectedId} shared={shared} />
        </Suspense>
        <CameraRig selectedId={selectedId} homeSignal={homeSignal} arrived={arrived} />
        <LabelTracker onTrack={track} onDone={placeNames} />
      </Canvas>

      <div className="island-labels">
        {places.map((place) => (
          <button
            key={place.id}
            type="button"
            className={`island-label${place.id === nextId ? ' is-next' : ''}`}
            aria-pressed={selectedId === place.id}
            ref={(el) => {
              shared.current.labels[place.id] = el;
            }}
            // pointer taps are handled above, so this only answers the keyboard and screen readers
            onClick={() => onSelect(place.id)}
          >
            <PlaceName id={place.id} name={place.name} stack={SMALL} />
          </button>
        ))}
        {nextId && !selectedId && <div className="island-next" ref={arrow}><img src="/places/next.svg" alt="" /></div>}
      </div>
    </div>
  );
}
