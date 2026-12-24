import { useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { DoubleSide, MathUtils, SplineCurve, Vector2 } from 'three'
import { cameraDistance, halfWidthAt, TABLE_Y } from './layout.ts'

const Z = 0

/** Profil du pied en céramique, tourné autour de l'axe vertical. */
const BASE_PROFILE: [number, number][] = [
  [0.01, 0],
  [0.2, 0],
  [0.24, 0.03],
  [0.33, 0.2],
  [0.35, 0.36],
  [0.29, 0.56],
  [0.16, 0.74],
  [0.07, 0.84],
  [0.05, 0.9],
  [0.02, 0.91],
]

/** Lampe mid-century, à moitié hors cadre quelle que soit la largeur de la fenêtre. */
export function Lamp() {
  const aspect = useThree((s) => s.size.width / s.size.height)
  const profile = useMemo(
    () => new SplineCurve(BASE_PROFILE.map(([x, y]) => new Vector2(x, y))).getPoints(48),
    [],
  )
  const frameEdge = halfWidthAt(cameraDistance(aspect) - Z, aspect)
  const x = -MathUtils.clamp(frameEdge, 1.75, 3.8)

  return (
    <group position={[x, TABLE_Y, Z]}>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[profile, 48]} />
        <meshStandardMaterial color="#c2602f" roughness={0.35} />
      </mesh>
      <mesh position-y={1.02}>
        <cylinderGeometry args={[0.022, 0.022, 0.3, 16]} />
        <meshStandardMaterial color="#c89b4a" metalness={0.9} roughness={0.3} />
      </mesh>
      {/* Abat-jour en tissu, éclairé de l'intérieur */}
      <mesh position-y={1.5}>
        <cylinderGeometry args={[0.46, 0.64, 0.8, 64, 1, true]} />
        <meshStandardMaterial
          color="#e9c993"
          emissive="#ff9d45"
          emissiveIntensity={0.75}
          roughness={1}
          side={DoubleSide}
        />
      </mesh>
      <pointLight
        position-y={1.45}
        color="#ffcf9c"
        intensity={9}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.002}
        shadow-normalBias={0.02}
        shadow-radius={6}
      />
    </group>
  )
}
