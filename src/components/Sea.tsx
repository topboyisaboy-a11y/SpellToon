import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color } from 'three';
import type { ShaderMaterial } from 'three';
import { calm } from './framing';

const vertex = `varying vec2 at; void main() { at = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
// Turquoise shallows round the island that deepen outwards, with slow nets of light. Far out it fades into the page behind.
const fragment = `
varying vec2 at; uniform float time; uniform vec3 shallow, deep, light;
float net(vec2 p) {
  p += 0.55 * vec2(sin(p.y * 0.9 + time * 0.31), cos(p.x * 0.8 - time * 0.27));
  vec2 q = p * mat2(0.8, -0.6, 0.6, 0.8);
  float a = abs(sin(p.x * 1.1 + 1.3 * sin(p.y * 0.7 + time * 0.2)));
  float b = abs(sin(q.y * 1.2 + 1.3 * sin(q.x * 0.6 - time * 0.17)));
  // broken up, so it glints here and there instead of drawing lines
  float here = smoothstep(0.1, 1.5, sin(p.x * 0.53 + time * 0.12) + sin(p.y * 0.61 - p.x * 0.2 - time * 0.1));
  return pow(1.0 - min(a, b), 3.2) * here;
}
void main() {
  float far = length(at * vec2(0.84, 1.0));
  vec3 sea = mix(shallow, deep, smoothstep(6.0, 19.0, far));
  sea = mix(sea, light, net(at * 1.25) * 0.17 * (1.0 - smoothstep(12.0, 24.0, far)));
  gl_FragColor = vec4(sea, 1.0 - smoothstep(15.0, 30.0, far));
  #include <colorspace_fragment>
}`;

export default function Sea() {
  const water = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ time: { value: 0 }, shallow: { value: new Color('#35d3e0') }, deep: { value: new Color('#1b9fdc') }, light: { value: new Color('#d6fbff') } }), []);
  useFrame((_, delta) => { if (water.current && !calm()) water.current.uniforms.time.value += Math.min(delta, 0.1); });
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.15, 0]} renderOrder={-1}>
      <circleGeometry args={[36, 48]} />
      <shaderMaterial ref={water} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent depthWrite={false} />
    </mesh>
  );
}
