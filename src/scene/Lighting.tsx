import { Environment, Lightformer } from '@react-three/drei'
import { useQuality } from '../store/quality.ts'

/**
 * Lumière douce venant de la pièce, derrière le visiteur à gauche. Une source étendue est
 * approchée par quatre projecteurs : l'ombre est nette au contact de l'objet et s'adoucit
 * en s'éloignant. Sur une machine lente, un seul projecteur central les remplace.
 */
const ROOM_LIGHT = {
  intensity: 42,
  points: [
    [-3.9, 2.0, 3.7],
    [-3.0, 1.75, 4.4],
    [-3.6, 2.75, 4.1],
    [-2.7, 2.5, 4.7],
  ] as [number, number, number][],
  center: [-3.3, 2.25, 4.2] as [number, number, number],
}

/** Éclairage d'appoint : la lampe et l'écran portent leurs propres sources. */
export function Lighting() {
  const softLight = useQuality((s) => s.softLight)
  const points = softLight ? ROOM_LIGHT.points : [ROOM_LIGHT.center]

  return (
    <>
      {points.map((position) => (
        <spotLight
          key={position.join()}
          position={position}
          angle={0.6}
          penumbra={1}
          color="#ffecd8"
          intensity={ROOM_LIGHT.intensity / points.length}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-near={1}
          shadow-camera-far={14}
          shadow-bias={-0.0004}
          shadow-normalBias={0.015}
          shadow-radius={softLight ? 5 : 10}
        />
      ))}

      {/* Lumière renvoyée par la pièce : elle vient de partout, mais pas à égalité */}
      <Environment resolution={128} frames={1} environmentIntensity={0.78}>
        <color attach="background" args={['#1b1a1a']} />
        {/* Plafond éclairé par la lampe */}
        <Lightformer
          color="#ffe6cb"
          intensity={1.5}
          position={[-2, 5, 0]}
          scale={[9, 8]}
          target={[0, 0, 0]}
        />
        {/* Abat-jour, vu dans les reflets */}
        <Lightformer
          color="#ffbd80"
          intensity={5}
          position={[-4, 1, 0.5]}
          scale={[1.4, 1.2]}
          target={[0, 0, 0]}
        />
        {/* Fond de la pièce, derrière le visiteur */}
        <Lightformer
          color="#fff0e0"
          intensity={0.9}
          position={[-1, 1.5, 7]}
          scale={[9, 4]}
          target={[0, 0, 0]}
        />
        {/* Jour froid et lointain, à droite */}
        <Lightformer
          color="#8fc4d6"
          intensity={0.9}
          position={[6, 2, 3]}
          scale={[4, 4]}
          target={[0, 0, 0]}
        />
        {/* Table, qui renvoie une teinte chaude par-dessous */}
        <Lightformer
          color="#94694c"
          intensity={0.5}
          position={[0, -3, 1]}
          scale={[10, 8]}
          target={[0, 0, 0]}
        />
      </Environment>
    </>
  )
}
