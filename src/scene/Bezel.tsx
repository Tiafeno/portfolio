import { useMemo } from 'react'
import { ExtrudeGeometry, Path, Shape } from 'three'
import { SCREEN } from './layout.ts'

const BEVEL = 0.024
const THICKNESS = 0.02
/** Avancée du cadre par rapport au centre de la dalle. */
const FRONT = 0.036
/** Recouvre entièrement le cadre anguleux du modèle. */
const OUTER = { width: 1.25, height: 1.03, radius: 0.05 }
const OPENING_RADIUS = 0.07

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

function createBezel() {
  // Le biseau élargit le contour et rétrécit l'ouverture : on compense les deux.
  const shape = new Shape()
  traceRoundedRect(
    shape,
    OUTER.width - BEVEL * 2,
    OUTER.height - BEVEL * 2,
    OUTER.radius - BEVEL,
  )
  const opening = new Path()
  traceRoundedRect(
    opening,
    SCREEN.width + BEVEL * 2,
    SCREEN.height + BEVEL * 2,
    OPENING_RADIUS + BEVEL,
  )
  shape.holes.push(opening)
  return new ExtrudeGeometry(shape, {
    depth: THICKNESS,
    bevelSize: BEVEL,
    bevelThickness: BEVEL,
    bevelSegments: 8,
    curveSegments: 16,
  })
}

/** Cadre moulé autour de la dalle, de la couleur du boîtier. */
export function Bezel() {
  const geometry = useMemo(() => createBezel(), [])

  return (
    <mesh
      geometry={geometry}
      position-z={FRONT - THICKNESS - BEVEL}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial color="#c5b9a1" roughness={0.6} />
    </mesh>
  )
}
