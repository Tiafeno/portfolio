import { Environment, Lightformer } from '@react-three/drei'

/** Éclairage d'appoint : la lampe et l'écran portent leurs propres sources. */
export function Lighting() {
  return (
    <>
      <ambientLight color="#fff0e0" intensity={1.1} />

      {/* Prolonge la lampe vers l'avant, pour que la façade ne reste pas dans l'ombre */}
      <spotLight
        position={[-3.4, 2, 4]}
        angle={0.55}
        penumbra={1}
        color="#ffd9b3"
        intensity={60}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
        shadow-radius={5}
      />

      {/* Reflets générés sur place : aucun fichier HDR à télécharger */}
      <Environment resolution={64} frames={1} environmentIntensity={0.5}>
        <Lightformer
          color="#ffbf80"
          intensity={3}
          position={[-4, 2, 2]}
          scale={[2, 3]}
          target={[0, 0, 0]}
        />
        <Lightformer
          color="#7fb8c4"
          intensity={0.6}
          position={[4, 3, 3]}
          scale={[3, 3]}
          target={[0, 0, 0]}
        />
      </Environment>
    </>
  )
}
