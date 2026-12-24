import { useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import { ExtrudeGeometry, Path, Shape } from 'three'
import { FACE_Z, SCREEN, TABLE_Y } from './layout.ts'
import { Screen } from './Screen.tsx'
import { StickyNote } from './StickyNote.tsx'

const CASE = '#d8ccb0'
const PLATE_DEPTH = 0.1
const BEVEL = 0.02

function traceRoundedRect(
  path: Path,
  cx: number,
  cy: number,
  width: number,
  height: number,
  r: number,
) {
  const left = cx - width / 2
  const right = cx + width / 2
  const bottom = cy - height / 2
  const top = cy + height / 2
  path.moveTo(left + r, bottom)
  path.lineTo(right - r, bottom)
  path.absarc(right - r, bottom + r, r, -Math.PI / 2, 0, false)
  path.lineTo(right, top - r)
  path.absarc(right - r, top - r, r, 0, Math.PI / 2, false)
  path.lineTo(left + r, top)
  path.absarc(left + r, top - r, r, Math.PI / 2, Math.PI, false)
  path.lineTo(left, bottom + r)
  path.absarc(left + r, bottom + r, r, Math.PI, Math.PI * 1.5, false)
}

/** Façade percée d'une vraie ouverture, pour que l'écran soit en retrait. */
function createFaceplate() {
  const shape = new Shape()
  traceRoundedRect(shape, 0, 0.04, 1.6 - BEVEL * 2, 1.92 - BEVEL * 2, 0.07)
  const opening = new Path()
  traceRoundedRect(
    opening,
    0,
    SCREEN.y,
    SCREEN.width + BEVEL * 2,
    SCREEN.height + BEVEL * 2,
    SCREEN.radius + BEVEL,
  )
  shape.holes.push(opening)
  return new ExtrudeGeometry(shape, {
    depth: PLATE_DEPTH,
    bevelSize: BEVEL,
    bevelThickness: BEVEL,
    bevelSegments: 10,
    curveSegments: 10,
  })
}

export function Computer() {
  const faceplate = useMemo(() => createFaceplate(), [])

  return (
    <group>
      <mesh
        geometry={faceplate}
        position={[0, 0, FACE_Z - PLATE_DEPTH - BEVEL]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={CASE} roughness={0.6} />
      </mesh>

      {/* Coque arrière */}
      <RoundedBox
        args={[1.56, 1.88, 1.36]}
        radius={0.06}
        position={[0, 0.04, -0.05]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={CASE} roughness={0.65} />
      </RoundedBox>

      {/* Socle en retrait */}
      <mesh position={[0, TABLE_Y + 0.05, 0]} castShadow>
        <boxGeometry args={[1.44, 0.1, 1.3]} />
        <meshStandardMaterial color="#8d8470" roughness={0.8} />
      </mesh>

      <Screen />

      {/* Lecteur de disquette */}
      <group position={[0.12, -0.52, FACE_Z]}>
        <RoundedBox args={[0.56, 0.05, 0.02]} radius={0.008}>
          <meshStandardMaterial color="#1d1a16" roughness={0.9} />
        </RoundedBox>
        <RoundedBox args={[0.16, 0.1, 0.014]} radius={0.006}>
          <meshStandardMaterial color="#b9ad92" roughness={0.6} />
        </RoundedBox>
      </group>

      {/* Plaque décorative aux teintes mid-century */}
      <group position={[-0.58, -0.7, FACE_Z]}>
        {['#d9902f', '#c4512d', '#1c7f8c'].map((color, i) => (
          <mesh key={color} position={[i * 0.05, 0, 0.003]}>
            <boxGeometry args={[0.05, 0.05, 0.01]} />
            <meshStandardMaterial color={color} roughness={0.5} />
          </mesh>
        ))}
      </group>

      <StickyNote />
    </group>
  )
}
