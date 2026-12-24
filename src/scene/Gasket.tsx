import { useMemo } from 'react'
import { ExtrudeGeometry, Path, Shape } from 'three'
import { traceRoundedRect } from '../lib/shapes.ts'
import { SCREEN } from './layout.ts'

const BEVEL = 0.01
const THICKNESS = 0.02
/** Avancée du joint par rapport au bord de la vitre. */
const FRONT = 0.02
/** Débord sur la vitre : juste assez pour couvrir les angles à facettes du modèle. */
const INSET = 0.011
const OPENING_RADIUS = 0.11
/** Partie enfoncée dans le boîtier, invisible. */
const BURIED = 0.03

function createGasket() {
  const shape = new Shape()
  traceRoundedRect(
    shape,
    SCREEN.width + BURIED * 2,
    SCREEN.height + BURIED * 2,
    OPENING_RADIUS,
  )
  // Le biseau rétrécit l'ouverture : on le compense.
  const opening = new Path()
  traceRoundedRect(
    opening,
    SCREEN.width + (BEVEL - INSET) * 2,
    SCREEN.height + (BEVEL - INSET) * 2,
    OPENING_RADIUS + BEVEL,
  )
  shape.holes.push(opening)
  return new ExtrudeGeometry(shape, {
    depth: THICKNESS,
    bevelSize: BEVEL,
    bevelThickness: BEVEL,
    bevelSegments: 6,
    curveSegments: 24,
  })
}

/** Joint moulé entre la vitre et le boîtier : il arrondit les angles de l'ouverture. */
export function Gasket() {
  const geometry = useMemo(() => createGasket(), [])

  return (
    <mesh geometry={geometry} position-z={FRONT - THICKNESS - BEVEL} receiveShadow>
      <meshStandardMaterial color="#beb49e" roughness={0.6} />
    </mesh>
  )
}
