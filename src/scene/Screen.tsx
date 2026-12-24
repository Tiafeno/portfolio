import { useEffect, useMemo, useRef, useState } from 'react'
import { Html } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { easing } from 'maath'
import { PlaneGeometry, type Mesh, type MeshBasicMaterial, type RectAreaLight } from 'three'
import { prefersReducedMotion } from '../lib/media.ts'
import { ScreenContent } from '../os/ScreenContent.tsx'
import { UI_WIDTH } from '../os/uiWidth.ts'
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js'
import { createCrtTexture } from '../lib/textures.ts'
import { useSession, type Phase } from '../store/session.ts'
import { Bezel } from './Bezel.tsx'
import { isNarrow, SCREEN, TILT } from './layout.ts'

RectAreaLightUniformsLib.init()

/** Luminosité de la dalle pour chaque phase. */
const GLOW: Record<Phase, number> = {
  off: 0,
  boot: 0.35,
  login: 0.8,
  unlocking: 1.3,
  desktop: 0.95,
}

/** Puissance de la dalle en tant que source de lumière, à pleine luminosité. */
const SCREEN_LIGHT = 2.6

const BULGE = 0.02
/** Débord de la dalle derrière le cadre, qui en masque les bords. */
const OVERLAP = 0.05

/** `Html` compte 400 / distanceFactor pixels par unité de scène. */
const uiDistanceFactor = (uiWidth: number) => (400 * SCREEN.width * 0.98) / uiWidth

function createBulgedPlane() {
  const geometry = new PlaneGeometry(
    SCREEN.width + OVERLAP,
    SCREEN.height + OVERLAP,
    24,
    18,
  )
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    const x = (position.getX(i) / SCREEN.width) * 2
    const y = (position.getY(i) / SCREEN.height) * 2
    position.setZ(i, (-BULGE * (x * x + y * y)) / 2)
  }
  geometry.computeVertexNormals()
  return geometry
}

export function Screen() {
  const isOn = useSession((s) => s.phase !== 'off')
  // Html doit se monter après le canvas, sinon l'interface reste vide quand on
  // revient de la version simple avec une session déjà ouverte.
  const [canvasReady, setCanvasReady] = useState(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setCanvasReady(true))
    return () => cancelAnimationFrame(frame)
  }, [])
  const compact = useThree((s) => isNarrow(s.size.width / s.size.height))
  const geometry = useMemo(() => createBulgedPlane(), [])
  const crt = useMemo(() => createCrtTexture(), [])
  const raster = useRef<Mesh>(null!)
  const material = useRef<MeshBasicMaterial>(null!)
  const light = useRef<RectAreaLight>(null!)

  useFrame((state, delta) => {
    const { phase } = useSession.getState()
    const dt = Math.min(delta, 0.1)
    // À l'allumage, l'image s'ouvre depuis une ligne horizontale.
    easing.damp(raster.current.scale, 'y', phase === 'off' ? 0.004 : 1, 0.12, dt)
    easing.damp(material.current, 'opacity', GLOW[phase] > 0 ? 1 : 0, 0.05, dt)
    easing.damp(light.current, 'intensity', GLOW[phase] * SCREEN_LIGHT, 0.3, dt)
    // Très léger scintillement, imperceptible hors de la vision périphérique.
    const flicker = prefersReducedMotion()
      ? 1
      : 1 + Math.sin(state.clock.elapsedTime * 37) * 0.012
    material.current.color.set('#a9cfd8').multiplyScalar((light.current.intensity / SCREEN_LIGHT) * 0.9 * flicker)
  })

  return (
    <group position={[0, SCREEN.y, SCREEN.z]} rotation-x={-TILT}>
      <Bezel />
      {/* Verre éteint */}
      <mesh geometry={geometry}>
        <meshStandardMaterial color="#0b1112" roughness={0.18} metalness={0.1} />
      </mesh>
      {/* Image allumée */}
      <mesh ref={raster} geometry={geometry} position-z={0.004} scale-y={0.004}>
        <meshBasicMaterial ref={material} map={crt} transparent opacity={0} />
      </mesh>
      {isOn && canvasReady && (
        <Html
          transform
          distanceFactor={uiDistanceFactor(UI_WIDTH[compact ? 'compact' : 'regular'])}
          position-z={0.004}
          zIndexRange={[10, 0]}
        >
          <ScreenContent compact={compact} />
        </Html>
      )}
      {/* La dalle éclaire comme une surface, vers le clavier et la table */}
      <rectAreaLight
        ref={light}
        position-z={0.05}
        rotation-y={Math.PI}
        width={SCREEN.width}
        height={SCREEN.height}
        color="#a8d8e6"
        intensity={0}
      />
    </group>
  )
}
