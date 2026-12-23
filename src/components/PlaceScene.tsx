import { Suspense, useEffect, useMemo, useRef } from 'react';
import type { ComponentRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import { Box3, MathUtils, Mesh, PerspectiveCamera, Vector3 } from 'three';
import type { Object3D } from 'three';
import ToyLights from './ToyLights';
import { FOV, calm, fitDistance } from './framing';
import { useTap } from './useTap';

type Pick = (x: number, y: number, reach: number) => void;
type Friend = { node: Object3D; middle: Vector3; size: number; hopAt: number };

const CENTRE = new Vector3(0, 0.5, -0.2);
const LIFT = MathUtils.degToRad(35);
const DIR = new Vector3(0, Math.sin(LIFT), Math.cos(LIFT));
const HOP = 0.75; // seconds

// The edge of the shallow water plus the tallest things at the back
const FRAME = [
  ...Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return new Vector3(Math.cos(a) * 7.7, -1, Math.sin(a) * 6.6);
  }),
  new Vector3(-1.5, 5.1, -2),
  new Vector3(1.5, 5.1, -2),
];

/** Moves the model's parts by name. The names are set in art/island/build_places.py. */
function PlaceModel({ model, onReady }: { model: string; onReady: (pick: Pick) => void }) {
  const { scene } = useGLTF(model);
  const get = useThree((s) => s.get);
  const animate = useRef<((time: number) => void) | null>(null);

  useEffect(() => {
    const moving: { kind: string; node: Object3D; y: number; phase: number }[] = [];
    const friends: Friend[] = [];
    scene.updateMatrixWorld(true);
    scene.traverse((o) => {
      if (o instanceof Mesh) {
        o.castShadow = o.name !== 'Water';
        o.receiveShadow = true;
      }
      const kind = /^P_(Spin|Wheel|Swing|Bob|Ferris|Cabin|Tap)/.exec(o.name)?.[1];
      if (!kind) return;
      if (kind === 'Tap') {
        const box = new Box3().setFromObject(o);
        friends.push({
          node: o,
          middle: box.getCenter(new Vector3()),
          size: box.getSize(new Vector3()).length() / 2.6,
          hopAt: -10,
        });
      } else if (o.name !== 'P_Ferris') {
        moving.push({ kind, node: o, y: (o.userData.y ??= o.position.y) as number, phase: moving.length * 1.7 });
      }
    });

    onReady((x, y, reach) => {
      const { camera, size, clock } = get();
      const p = new Vector3();
      const scale = size.height / 2 / Math.tan(MathUtils.degToRad((camera as PerspectiveCamera).fov / 2));
      let best: Friend | null = null;
      let bestD = Infinity;
      for (const f of friends) {
        const r = (f.size * scale) / f.middle.distanceTo(camera.position);
        p.copy(f.middle).project(camera);
        const d = Math.hypot(((p.x + 1) / 2) * size.width - x, ((1 - p.y) / 2) * size.height - y);
        if (d < Math.max(r, reach) && d < bestD) {
          best = f;
          bestD = d;
        }
      }
      if (best) best.hopAt = clock.elapsedTime;
    });

    animate.current = (t) => {
      const still = calm();
      for (const f of friends) {
        const s = (t - f.hopAt) / HOP;
        const y = (f.node.userData.y ??= f.node.position.y) as number;
        const base = (f.node.userData.s ??= f.node.scale.x) as number;
        if (s >= 1) {
          f.node.position.y = y;
          f.node.scale.setScalar(base);
        } else if (still) {
          // no jumping about: a small, steady swell still answers the tap
          f.node.scale.setScalar(base * 1.08);
        } else {
          // two hops, the second smaller, with a squash on each landing
          const h = Math.abs(Math.sin(s * Math.PI * 2)) * (1 - s);
          f.node.position.y = y + h * 0.75;
          const squash = (h - 0.25) * 0.22 * (1 - s);
          f.node.scale.set(base * (1 - squash), base * (1 + squash), base * (1 - squash));
        }
      }
      if (still) return;
      for (const { kind, node, y, phase } of moving) {
        if (kind === 'Spin') node.rotation.y = t * (node.name === 'P_Spin_Train' ? 0.22 : 0.5);
        else if (kind === 'Ferris') node.rotation.z = -t * 0.3;
        else if (kind === 'Cabin') node.rotation.z = t * 0.3;
        else if (kind === 'Wheel') node.rotation.z = -t * 1.4;
        else if (kind === 'Swing') node.rotation.x = Math.sin(t * 2 + phase) * 0.45;
        else node.position.y = y + Math.sin(t * 1.5 + phase) * 0.09;
      }
    };
  }, [scene, get, onReady]);

  useFrame(({ clock }) => animate.current?.(clock.elapsedTime));

  return <primitive object={scene} />;
}

function PlaceCamera() {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const explored = useRef(false);
  const size = useThree((s) => s.size);
  const get = useThree((s) => s.get);
  const distance = useMemo(
    () => fitDistance(FRAME, CENTRE, DIR, size.width / size.height, { side: 0.98, top: 0.96, bottom: -0.97 }),
    [size.width, size.height],
  );

  useEffect(() => {
    if (!controls.current || explored.current) return;
    get().camera.position.copy(CENTRE).addScaledVector(DIR, distance);
    controls.current.target.copy(CENTRE);
    controls.current.update();
  }, [distance, get]);

  // two fingers can move the view, but never off the island
  useFrame(({ camera }) => {
    const c = controls.current;
    if (!c) return;
    const x = MathUtils.clamp(c.target.x, -3.2, 3.2);
    const y = MathUtils.clamp(c.target.y, 0, 1.8);
    const z = MathUtils.clamp(c.target.z, -3, 3);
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
        explored.current = true;
      }}
      minDistance={distance * 0.35}
      maxDistance={distance * 1.1}
      minPolarAngle={0.35}
      maxPolarAngle={1.35}
      rotateSpeed={0.6}
      zoomSpeed={0.9}
      enableDamping
      dampingFactor={0.1}
    />
  );
}

export default function PlaceScene({ model }: { model: string }) {
  const box = useRef<HTMLDivElement>(null);
  const pick = useRef<Pick | null>(null);
  const setPick = useMemo(() => (p: Pick) => void (pick.current = p), []);
  const taps = useTap((x, y, pointerType) => {
    const b = box.current?.getBoundingClientRect();
    if (b) pick.current?.(x - b.left, y - b.top, pointerType === 'mouse' ? 8 : 26);
  });

  return (
    <div className="place-scene" ref={box} {...taps}>
      <Canvas
        key={model}
        shadows="percentage"
        flat
        dpr={[1, 1.75]}
        camera={{ position: [0, 14, 20], fov: FOV, near: 1, far: 200 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ToyLights reach={8.5} />
        <Suspense fallback={null}>
          <PlaceModel model={model} onReady={setPick} />
        </Suspense>
        <PlaceCamera />
      </Canvas>
    </div>
  );
}
