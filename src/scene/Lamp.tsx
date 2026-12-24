import { useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { DoubleSide, MathUtils, Object3D, SplineCurve, Vector2 } from 'three'
import { createShadeGlowTexture } from '../lib/textures.ts'
import { cameraDistance, halfWidthAt, TABLE_Y } from './layout.ts'

const Z = 0
const BULB_Y = 1.45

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
  const glow = useMemo(() => createShadeGlowTexture(), [])
  const below = useMemo(() => new Object3D(), [])
  const above = useMemo(() => new Object3D(), [])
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
      {/* Abat-jour en tissu, plus lumineux à hauteur de l'ampoule */}
      <mesh position-y={1.5}>
        <cylinderGeometry args={[0.46, 0.64, 0.8, 64, 1, true]} />
        <meshStandardMaterial
          color="#e9c993"
          emissive="#ffa552"
          emissiveMap={glow}
          emissiveIntensity={1.15}
          roughness={1}
          side={DoubleSide}
        />
      </mesh>
      <group position-y={BULB_Y}>
        {/* Lumière tamisée par le tissu, dans toutes les directions */}
        <pointLight
          color="#ffcb98"
          intensity={6}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-near={0.1}
          shadow-camera-far={14}
          shadow-bias={-0.002}
          shadow-normalBias={0.02}
          shadow-radius={8}
        />
        {/* Lumière directe de l'ampoule, par les ouvertures du bas et du haut */}
        <primitive object={below} position={[0, -1, 0]} />
        <spotLight
          target={below}
          color="#ffd3a3"
          intensity={10}
          angle={1.06}
          penumbra={0.35}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-near={0.1}
          shadow-camera-far={8}
          shadow-bias={-0.001}
          shadow-normalBias={0.02}
          shadow-radius={6}
        />
        <primitive object={above} position={[0, 1, 0]} />
        <spotLight
          target={above}
          color="#ffd3a3"
          intensity={14}
          angle={0.85}
          penumbra={0.4}
        />
      </group>
    </group>
  )
}
