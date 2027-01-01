/** The same warm sun and soft sky on the island and in every place. `reach` is how far shadows are drawn. */
export default function ToyLights({ reach }: { reach: number }) {
  return (
    <>
      <hemisphereLight args={['#eaf6ff', '#ffe2b0', 1.65]} />
      <directionalLight
        position={[-9, 18, 9]}
        intensity={2.75}
        color="#ffe9c4"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
      >
        <orthographicCamera attach="shadow-camera" args={[-reach, reach, reach, -reach, 1, 45]} />
      </directionalLight>
    </>
  );
}
