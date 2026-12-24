import { Suspense, useMemo } from 'react'
import { Text } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import handwriting from '@fontsource/caveat/files/caveat-latin-700-normal.woff?url'
import { DoubleSide, PlaneGeometry } from 'three'
import { PASSWORD } from '../config.ts'
import { faceZ, isNarrow, TILT } from './layout.ts'

const SIZE = 0.28
const CURL = 0.055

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
      color="#3a4468"
      anchorX="center"
      anchorY="middle"
      position={[0, y, curlAt(y) + 0.006]}
      rotation={[-Math.atan(slopeAt(y)), 0, 0.03]}
    >
      {children}
    </Text>
  )
}

/**
 * Collé sur le bord droit de l'ordinateur, dont il dépasse un peu.
 * Sur une fenêtre étroite, il reste sur la façade pour ne pas sortir du cadre.
 */
export function StickyNote() {
  const narrow = useThree((s) => isNarrow(s.size.width / s.size.height))
  const [x, y] = narrow ? [0.56, -0.56] : [0.72, -0.56]
  const paper = useMemo(() => createCurledPaper(), [])
  // Un mot de passe long est écrit plus petit pour tenir sur le papier.
  const size = Math.min(SIZE * 0.26, (SIZE * 1.7) / Math.max(PASSWORD.length, 1))

  return (
    <group position={[x, y, faceZ(y) + 0.024]} rotation={[-TILT, 0, -0.07]}>
      <mesh geometry={paper} castShadow receiveShadow>
        <meshStandardMaterial color="#e6cf72" roughness={0.9} side={DoubleSide} />
      </mesh>
      <Suspense fallback={null}>
        <Line y={SIZE * 0.2} size={SIZE * 0.15}>
          mot de passe :
        </Line>
        <Line y={SIZE * -0.09} size={size}>
          {PASSWORD}
        </Line>
      </Suspense>
    </group>
  )
}
