import { useMemo } from 'react'
import { DoubleSide, PlaneGeometry } from 'three'
import {
  createPaperTexture,
  drawComposition,
  drawNotes,
  drawSketch,
} from '../lib/paperArt.ts'
import { TABLE_Y } from './layout.ts'

/** Pixels de texture par unité de scène. */
const DENSITY = 1400

/** De la feuille du dessous à celle du dessus, éparpillées devant la lampe. */
const SHEETS = [
  { draw: drawComposition, size: [0.58, 0.74], at: [-1.62, 0.8], turn: 0.42, curl: 0 },
  { draw: drawNotes, size: [0.48, 0.5], at: [-1.94, 1.1], turn: 0.16, curl: 0.03 },
  { draw: drawSketch, size: [0.7, 0.5], at: [-1.37, 1.14], turn: -0.13, curl: 0.045 },
] as const

/** Feuille souple : un coin se relève et le papier gondole à peine. */
function createSheet(width: number, height: number, curl: number) {
  const geometry = new PlaneGeometry(width, height, 24, 24)
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    const u = position.getX(i) / width + 0.5
    const v = 0.5 - position.getY(i) / height
    const corner = Math.pow(Math.max(0, (u + v - 1.25) / 0.75), 2) * curl
    const ripple = (1 + Math.sin(u * 5 + v * 3)) * 0.0015
    position.setZ(i, corner + ripple)
  }
  geometry.computeVertexNormals()
  return geometry
}

function Sheet({ sheet, level }: { sheet: (typeof SHEETS)[number]; level: number }) {
  const { draw, size, at, turn, curl } = sheet
  const [width, height] = size
  const geometry = useMemo(() => createSheet(width, height, curl), [width, height, curl])
  const texture = useMemo(
    () => createPaperTexture(draw, Math.round(width * DENSITY), Math.round(height * DENSITY)),
    [draw, width, height],
  )

  return (
    <group position={[at[0], TABLE_Y + 0.004 + level * 0.007, at[1]]} rotation-y={turn}>
      <mesh geometry={geometry} rotation-x={-Math.PI / 2} castShadow receiveShadow>
        <meshStandardMaterial color="#d6d2ca" map={texture} roughness={0.95} side={DoubleSide} />
      </mesh>
    </group>
  )
}

/** Crayon à papier hexagonal, couché sur les feuilles. */
function Pencil() {
  const radius = 0.017
  return (
    <group position={[-1.8, TABLE_Y + 0.038, 1.22]} rotation={[0, 0.5, Math.PI / 2]}>
      <mesh castShadow>
        <cylinderGeometry args={[radius, radius, 0.5, 6]} />
        <meshStandardMaterial color="#1d7f8c" roughness={0.45} flatShading />
      </mesh>
      <mesh position-y={-0.285} rotation-x={Math.PI} castShadow>
        <coneGeometry args={[radius, 0.07, 12]} />
        <meshStandardMaterial color="#e0b98a" roughness={0.8} />
      </mesh>
      <mesh position-y={-0.31} rotation-x={Math.PI}>
        <coneGeometry args={[radius * 0.36, 0.026, 8]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.6} />
      </mesh>
      <mesh position-y={0.265}>
        <cylinderGeometry args={[radius, radius, 0.03, 16]} />
        <meshStandardMaterial color="#c89b4a" metalness={0.8} roughness={0.35} />
      </mesh>
      <mesh position-y={0.295}>
        <cylinderGeometry args={[radius * 0.95, radius * 0.95, 0.035, 16]} />
        <meshStandardMaterial color="#c97a66" roughness={0.9} />
      </mesh>
    </group>
  )
}

/** Feuilles d'atelier entre la lampe et l'ordinateur. */
export function DeskPapers() {
  return (
    <>
      {SHEETS.map((sheet, level) => (
        <Sheet key={level} sheet={sheet} level={level} />
      ))}
      <Pencil />
    </>
  )
}
