import { Suspense, useEffect, useMemo, useRef } from 'react';
import type { ComponentRef, CSSProperties, PointerEvent as ReactPointerEvent, RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import { MathUtils, Mesh, PerspectiveCamera, Vector3 } from 'three';
import type { Object3D } from 'three';
import { ISLAND_URL } from './islandDownload';
import { PLACE_SPOTS, fromMap } from './islandPlaces';
import './IslandMap.css';

export type MapPlace = { id: string; name: string; color: string };

type Props = {
  places: MapPlace[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  /** Change this number to fly back to the whole island. */
  homeSignal: number;
};

/** Screen position of each landmark, refreshed every frame for tap picking. */
type Spot = { x: number; y: number; r: number };
type Shared = {
  spots: Record<string, Spot>;
  labels: Record<string, HTMLButtonElement | null>;
  hover: string | null;
};
type Controls = ComponentRef<typeof OrbitControls>;

const PLAZA_Y = 0.4;
const CENTRE = new Vector3(0.1, 0, 0);
const TAP_SLOP = { mouse: 5, pen: 9, touch: 14 } as Record<string, number>;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Outermost points of the country (and the tallest landmarks), used to frame it
const FRAME = [
  ...([[2.6, 6.2], [2.6, 9], [3.5, 11.9], [4.1, 13.6], [6.2, 4.1], [9.6, 5.9], [11.4, 6.3], [13.7, 10.9], [14.8, 11.6], [13.7, 13.8], [8, 13.4]] as const)
    .map(([lon, lat]) => { const [x, z] = fromMap(lon, lat); return new Vector3(x, 0, z); }),
  new Vector3(PLACE_SPOTS.fun[0], 3.2, PLACE_SPOTS.fun[1]),
  new Vector3(PLACE_SPOTS.story[0], 3, PLACE_SPOTS.story[1]),
];

/** Camera position that shows the whole island inside the free screen area. */
function overview(width: number, height: number) {
  const portrait = width < height;
  const lift = MathUtils.degToRad(portrait ? 62 : 54);
  const dir = new Vector3(0, Math.sin(lift), Math.cos(lift));
  const cam = new PerspectiveCamera(32, width / height, 0.1, 300);
  // keep clear of the heading above and the bar below
  const top = 1 - (2 * Math.min(128, height * 0.24)) / height;
  const bottom = -1 + (2 * Math.min(84, height * 0.18)) / height;
  let near = 10;
  let far = 160;
  const v = new Vector3();
  for (let i = 0; i < 20; i++) {
    const d = (near + far) / 2;
    cam.position.copy(CENTRE).addScaledVector(dir, d);
    cam.lookAt(CENTRE);
    cam.updateMatrixWorld();
    const fits = FRAME.every((p) => {
      v.copy(p).project(cam);
      return Math.abs(v.x) < 0.95 && v.y < top && v.y > bottom;
    });
    if (fits) far = d;
    else near = d;
  }
  return { position: CENTRE.clone().addScaledVector(dir, far), distance: far };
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
function CameraRig({ selectedId, homeSignal }: { selectedId: string | null; homeSignal: number }) {
  const controls = useRef<Controls>(null);
  const flight = useRef<{ position: Vector3; target: Vector3 } | null>(null);
  const explored = useRef(false);
  const lastPick = useRef<string | null>(null);
  const lastSignal = useRef(homeSignal);
  const size = useThree((s) => s.size);
  const get = useThree((s) => s.get);
  const home = useMemo(() => overview(size.width, size.height), [size.width, size.height]);

  // reframe on resize or rotation, but never undo what the child has done
  useEffect(() => {
    const c = controls.current;
    if (!c || explored.current || lastPick.current) return;
    get().camera.position.copy(home.position);
    c.target.copy(CENTRE);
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
      flight.current = { target: CENTRE.clone(), position: home.position.clone() };
    }
  }, [selectedId, homeSignal, home, get]);

  useFrame(({ camera }, delta) => {
    const c = controls.current;
    const f = flight.current;
    if (!c) return;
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
function LabelTracker({ onTrack }: { onTrack: (id: string, spot: Spot, labelX: number, labelY: number) => void }) {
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
      // a nameplate at the foot of the landmark, on the side facing the camera
      const dx = camera.position.x - x;
      const dz = camera.position.z - z;
      const len = Math.hypot(dx, dz) || 1;
      p.set(x + (dx / len) * 1.75, PLAZA_Y, z + (dz / len) * 1.75);
      const [lx, ly] = toScreen();
      onTrack(id, { x: sx, y: sy, r }, lx, ly);
    }
  }, -1);
  return null;
}

export default function IslandMap({ places, selectedId, onSelect, homeSignal }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const shared = useRef<Shared>({ spots: {}, labels: {}, hover: null });
  const fingers = useRef(new Set<number>());
  const press = useRef<{ x: number; y: number; tap: boolean } | null>(null);

  function track(id: string, spot: Spot, x: number, y: number) {
    shared.current.spots[id] = spot;
    const el = shared.current.labels[id];
    if (el) el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -30%)`;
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

  // One finger that barely moves is a tap. Drags and pinches never select.
  // There is no time limit: small children press slowly.
  function onPointerDown(e: ReactPointerEvent) {
    fingers.current.add(e.pointerId);
    press.current = {
      x: e.clientX,
      y: e.clientY,
      tap: fingers.current.size === 1 && e.button === 0,
    };
  }

  function onPointerMove(e: ReactPointerEvent) {
    const p = press.current;
    if (p && fingers.current.size) {
      if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > (TAP_SLOP[e.pointerType] ?? 10)) p.tap = false;
      return;
    }
    if (e.pointerType !== 'mouse') return;
    const id = placeAt(e.clientX, e.clientY, 0);
    shared.current.hover = id;
    if (box.current) box.current.style.cursor = id ? 'pointer' : 'grab';
  }

  function onPointerUp(e: ReactPointerEvent) {
    fingers.current.delete(e.pointerId);
    const p = press.current;
    if (fingers.current.size || !p) return;
    press.current = null;
    if (p.tap) {
      onSelect(placeAt(e.clientX, e.clientY, e.pointerType === 'mouse' ? 0 : 30));
    }
  }

  function onPointerCancel(e: ReactPointerEvent) {
    fingers.current.delete(e.pointerId);
    press.current = null;
  }

  return (
    <div
      className="island-map"
      ref={box}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onPointerLeave={() => {
        shared.current.hover = null;
      }}
    >
      <Canvas shadows="percentage" flat dpr={[1, 1.75]} camera={{ position: [0, 34, 26], fov: 32, near: 1, far: 200 }} gl={{ antialias: true, alpha: true }}>
        <hemisphereLight args={['#f4fbff', '#ffe2b0', 1.9]} />
        <directionalLight
          position={[-9, 18, 9]}
          intensity={2.3}
          color="#fff1d8"
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0006}
          shadow-normalBias={0.03}
        >
          <orthographicCamera attach="shadow-camera" args={[-13, 13, 12, -12, 1, 45]} />
        </directionalLight>
        <Suspense fallback={null}>
          <IslandModel selectedId={selectedId} shared={shared} />
        </Suspense>
        <CameraRig selectedId={selectedId} homeSignal={homeSignal} />
        <LabelTracker onTrack={track} />
      </Canvas>

      <div className="island-labels">
        {places.map((place) => (
          <button
            key={place.id}
            type="button"
            className={`island-label${place.name.length > 11 ? ' is-long' : ''}`}
            aria-pressed={selectedId === place.id}
            style={{ '--c': place.color } as CSSProperties}
            ref={(el) => {
              shared.current.labels[place.id] = el;
            }}
            // pointer taps are handled above, so this only answers the keyboard and screen readers
            onClick={() => onSelect(place.id)}
          >
            <span>{place.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
