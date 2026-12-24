import { Suspense, useMemo } from 'react'
import { Text } from '@react-three/drei'
import handwriting from '@fontsource/caveat/files/caveat-latin-700-normal.woff?url'
import { DoubleSide, PlaneGeometry } from 'three'
import { PASSWORD } from '../config.ts'
import { FACE_Z } from './layout.ts'

const SIZE = 0.48
const CURL = 0.09

/** Décollement du papier : nul en haut (bande adhésive), maximal en bas. */
const curlAt = (y: number) => CURL * Math.pow(0.5 - y / SIZE, 3)
const slopeAt = (y: number) => (3 * CURL * Math.pow(0.5 - y / SIZE, 2)) / SIZE

function createCurledPaper() {
  const geometry = new PlaneGeometry(SIZE, SIZE, 1, 16)
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    position.setZ(i, curlAt(position.getY(i)))
  }
  geometry.computeVertexNormals()
  return geometry
}

function Line({ y, size, children }: { y: number; size: number; children: string }) {
  return (
    <Text
      font={handwriting}
      fontSize={size}
      maxWidth={SIZE}
      color="#1d2b57"
      anchorX="center"
      anchorY="middle"
      position={[0, y, curlAt(y) + 0.006]}
      rotation={[-Math.atan(slopeAt(y)), 0, 0.03]}
    >
      {children}
    </Text>
  )
}

/** Collé sur le bord droit de l'ordinateur, dont il dépasse un peu. */
export function StickyNote() {
  const paper = useMemo(() => createCurledPaper(), [])
  // Un mot de passe long est écrit plus petit pour tenir sur le papier.
  const size = Math.min(0.17, (SIZE * 2) / Math.max(PASSWORD.length, 1))

  return (
    <group position={[0.74, -0.5, FACE_Z + 0.004]} rotation-z={-0.07}>
      <mesh geometry={paper} castShadow receiveShadow>
        <meshStandardMaterial color="#f7d64a" roughness={0.9} side={DoubleSide} />
      </mesh>
      <Suspense fallback={null}>
        <Line y={0.12} size={0.085}>
          mot de passe :
        </Line>
        <Line y={-0.04} size={size}>
          {PASSWORD}
        </Line>
      </Suspense>
    </group>
  )
}
