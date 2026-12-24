import { useEffect, useMemo, useRef, useState } from 'react'
import { Html } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { easing } from 'maath'
import type { BufferGeometry, Mesh, MeshBasicMaterial, RectAreaLight } from 'three'
import { prefersReducedMotion } from '../lib/media.ts'
import { ScreenContent } from '../os/ScreenContent.tsx'
import { UI_WIDTH } from '../os/uiWidth.ts'
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js'
import { createCrtTexture } from '../lib/textures.ts'
import { useQuality } from '../store/quality.ts'
import { useSession, type Phase } from '../store/session.ts'
import { Gasket } from './Gasket.tsx'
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
const SCREEN_LIGHT = 3.4

/**
 * Largeur de l'interface sur la dalle : un peu moins que l'ouverture, dont les angles sont
 * arrondis. L'image du tube, derrière, va jusqu'aux bords.
 */
const UI_SCENE_WIDTH = 1.04

/** `Html` compte 400 / distanceFactor pixels par unité de scène. */
const uiDistanceFactor = (uiWidth: number) => (400 * UI_SCENE_WIDTH) / uiWidth

/** `glass` est la vitre du modèle, dans le repère de l'écran : l'image épouse son contour. */
export function Screen({ glass }: { glass: BufferGeometry }) {
  const isOn = useSession((s) => s.phase !== 'off')
  // Html doit se monter après le canvas, sinon l'interface reste vide quand on
  // revient de la version simple avec une session déjà ouverte.
  const [canvasReady, setCanvasReady] = useState(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setCanvasReady(true))
    return () => cancelAnimationFrame(frame)
  }, [])
  const compact = useThree((s) => isNarrow(s.size.width / s.size.height))
  const softLight = useQuality((s) => s.softLight)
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
      <Gasket />
      {/* Verre éteint */}
      <mesh geometry={glass}>
        <meshStandardMaterial color="#0b1112" roughness={0.18} metalness={0.1} />
      </mesh>
      {/* Image allumée */}
      <mesh ref={raster} geometry={glass} position-z={0.004} scale-y={0.004}>
        <meshBasicMaterial ref={material} map={crt} transparent opacity={0} />
      </mesh>
      {isOn && canvasReady && (
        // Dans le plan du bord de la vitre, pour rester calé sur l'ouverture quand on bouge.
        <Html
          transform
          distanceFactor={uiDistanceFactor(UI_WIDTH[compact ? 'compact' : 'regular'])}
          zIndexRange={[10, 0]}
        >
          <ScreenContent compact={compact} />
        </Html>
      )}
      {/* La dalle éclaire comme une surface, vers le clavier et la table */}
      <rectAreaLight
        ref={light}
        visible={softLight}
        position-z={0.05}
        rotation-y={Math.PI}
        width={SCREEN.width}
        height={SCREEN.height}
        color="#86cfe6"
        intensity={0}
      />
    </group>
  )
}
