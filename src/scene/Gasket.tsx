import { useMemo } from 'react'
import { ExtrudeGeometry, Path, Shape } from 'three'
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

function traceRoundedRect(path: Path, width: number, height: number, r: number) {
  const x = width / 2
  const y = height / 2
  path.moveTo(-x + r, -y)
  path.lineTo(x - r, -y)
  path.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false)
  path.lineTo(x, y - r)
  path.absarc(x - r, y - r, r, 0, Math.PI / 2, false)
  path.lineTo(-x + r, y)
  path.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false)
  path.lineTo(-x, -y + r)
  path.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false)
}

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
