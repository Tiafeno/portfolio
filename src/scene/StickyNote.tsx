import { Suspense, useMemo } from 'react'
import { Text } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import handwriting from '@fontsource/caveat/files/caveat-latin-700-normal.woff?url'
import { DoubleSide, MathUtils, PlaneGeometry } from 'three'
import { PASSWORD } from '../config.ts'
import { faceZ, isNarrow, TILT } from './layout.ts'

const SIZE = 0.28
const CURL = 0.055

/** Écrit en biais, en montant : huit caractères tiennent ainsi dans la largeur du papier. */
const PASSWORD_TILT = MathUtils.degToRad(30)
const PASSWORD_SIZE = SIZE * 0.225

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

type LineProps = { y: number; size: number; tilt?: number; children: string }

function Line({ y, size, tilt = 0.03, children }: LineProps) {
  return (
    <Text
      font={handwriting}
      fontSize={size}
      maxWidth={SIZE}
      color="#3a4468"
      anchorX="center"
      anchorY="middle"
      position={[0, y, curlAt(y) + 0.009]}
      rotation={[-Math.atan(slopeAt(y)), 0, tilt]}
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
  const [x, y] = narrow ? [0.56, -0.55] : [0.73, -0.55]
  const paper = useMemo(() => createCurledPaper(), [])

  return (
    <group position={[x, y, faceZ(y) + 0.024]} rotation={[-TILT, 0, -0.07]}>
      <mesh geometry={paper} castShadow receiveShadow>
        <meshStandardMaterial color="#e6cf72" roughness={0.9} side={DoubleSide} />
      </mesh>
      <Suspense fallback={null}>
        <Line y={SIZE * 0.36} size={SIZE * 0.15}>
          mot de passe :
        </Line>
        <Line y={SIZE * -0.09} size={PASSWORD_SIZE} tilt={PASSWORD_TILT}>
          {PASSWORD}
        </Line>
      </Suspense>
    </group>
  )
}
