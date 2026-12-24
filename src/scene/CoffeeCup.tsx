import { useMemo } from 'react'
import { DoubleSide, SplineCurve, Vector2 } from 'three'
import { TABLE_Y } from './layout.ts'
import { Steam } from './Steam.tsx'

const COASTER_HEIGHT = 0.025
const COFFEE_Y = 0.285

/** Profil extérieur puis intérieur de la tasse, tourné autour de l'axe vertical. */
const OUTSIDE: [number, number][] = [
  [0.105, 0],
  [0.125, 0.012],
  [0.165, 0.1],
  [0.188, 0.22],
  [0.192, 0.335],
]
const INSIDE: [number, number][] = [
  [0.18, 0.335],
  [0.174, 0.22],
  [0.15, 0.1],
  [0.01, 0.04],
]

const toCurve = (points: [number, number][]) =>
  new SplineCurve(points.map(([x, y]) => new Vector2(x, y))).getPoints(20)

/** Tasse de café fumante sur son sous-verre, à droite de l'ordinateur, juste derrière le câble de la souris. */
export function CoffeeCup() {
  const profile = useMemo(() => [...toCurve(OUTSIDE), ...toCurve(INSIDE)], [])

  return (
    <group position={[2.03, TABLE_Y, 0.05]}>
      {/* Sous-verre : liège cerclé de terracotta */}
      <mesh position-y={COASTER_HEIGHT / 2} castShadow receiveShadow>
        <cylinderGeometry args={[0.29, 0.29, COASTER_HEIGHT, 64]} />
        <meshStandardMaterial color="#b4481f" roughness={0.8} />
      </mesh>
      <mesh position-y={COASTER_HEIGHT + 0.002} rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[0.262, 64]} />
        <meshStandardMaterial color="#c99a63" roughness={1} />
      </mesh>

      <group position-y={COASTER_HEIGHT + 0.003}>
        <mesh castShadow receiveShadow>
          <latheGeometry args={[profile, 64]} />
          <meshStandardMaterial color="#efe4cc" roughness={0.3} side={DoubleSide} />
        </mesh>
        {/* Anse, tournée vers la main droite */}
        <group rotation-y={-0.45}>
          <mesh position={[0.171, 0.185, 0]} rotation-z={-Math.PI / 2 - 0.12} castShadow>
            <torusGeometry args={[0.085, 0.02, 16, 40, Math.PI]} />
            <meshStandardMaterial color="#efe4cc" roughness={0.3} />
          </mesh>
        </group>
        <mesh position-y={COFFEE_Y} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[0.178, 48]} />
          <meshStandardMaterial color="#3a1d0e" roughness={0.15} />
        </mesh>
        <group position-y={COFFEE_Y + 0.02}>
          <Steam />
        </group>
      </group>
    </group>
  )
}
