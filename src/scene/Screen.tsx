import { useMemo, useRef } from 'react'
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { easing } from 'maath'
import { PlaneGeometry, type Mesh, type MeshBasicMaterial, type PointLight } from 'three'
import { ScreenContent } from '../os/ScreenContent.tsx'
import { createCrtTexture } from '../lib/textures.ts'
import { useSession, type Phase } from '../store/session.ts'
import { SCREEN } from './layout.ts'

/** Luminosité de la dalle pour chaque phase. */
const GLOW: Record<Phase, number> = {
  off: 0,
  boot: 0.35,
  login: 0.8,
  unlocking: 1.3,
  desktop: 0.95,
}

const BULGE = 0.035

/** Largeur en pixels de l'interface affichée sur la dalle (640 × 480). */
const UI_WIDTH = 640
/** `Html` compte 400 / distanceFactor pixels par unité de scène. */
const UI_DISTANCE_FACTOR = (400 * SCREEN.width * 0.98) / UI_WIDTH

function createBulgedPlane() {
  // Un peu plus grand que l'ouverture : la façade masque les bords.
  const geometry = new PlaneGeometry(SCREEN.width + 0.06, SCREEN.height + 0.06, 24, 18)
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    const x = (position.getX(i) / SCREEN.width) * 2
    const y = (position.getY(i) / SCREEN.height) * 2
    position.setZ(i, BULGE * (1 - (x * x + y * y) / 2))
  }
  geometry.computeVertexNormals()
  return geometry
}

export function Screen() {
  const isOn = useSession((s) => s.phase !== 'off')
  const geometry = useMemo(() => createBulgedPlane(), [])
  const crt = useMemo(() => createCrtTexture(), [])
  const raster = useRef<Mesh>(null!)
  const material = useRef<MeshBasicMaterial>(null!)
  const light = useRef<PointLight>(null!)

  useFrame((state, delta) => {
    const { phase } = useSession.getState()
    const dt = Math.min(delta, 0.1)
    // À l'allumage, l'image s'ouvre depuis une ligne horizontale.
    easing.damp(raster.current.scale, 'y', phase === 'off' ? 0.004 : 1, 0.12, dt)
    easing.damp(material.current, 'opacity', GLOW[phase] > 0 ? 1 : 0, 0.05, dt)
    easing.damp(light.current, 'intensity', GLOW[phase] * 0.9, 0.3, dt)
    // Très léger scintillement, imperceptible hors de la vision périphérique.
    const flicker = 1 + Math.sin(state.clock.elapsedTime * 37) * 0.012
    material.current.color.set('#a9cfd8').multiplyScalar(light.current.intensity * flicker)
  })

  return (
    <group position={[0, SCREEN.y, SCREEN.z - BULGE]}>
      {/* Verre éteint */}
      <mesh geometry={geometry}>
        <meshStandardMaterial color="#0b1112" roughness={0.18} metalness={0.1} />
      </mesh>
      {/* Image allumée */}
      <mesh ref={raster} geometry={geometry} position-z={0.004} scale-y={0.004}>
        <meshBasicMaterial ref={material} map={crt} transparent opacity={0} />
      </mesh>
      {isOn && (
        <Html
          transform
          distanceFactor={UI_DISTANCE_FACTOR}
          position-z={BULGE + 0.006}
          zIndexRange={[10, 0]}
        >
          <ScreenContent />
        </Html>
      )}
      {/* Lueur froide projetée sur la table */}
      <pointLight
        ref={light}
        position={[0, -0.1, 0.75]}
        color="#a8d8e6"
        intensity={0}
        distance={4}
      />
    </group>
  )
}
