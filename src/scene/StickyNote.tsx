import { Suspense, useMemo } from 'react'
import { Text } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import handwriting from '@fontsource/caveat/files/caveat-latin-700-normal.woff?url'
import { DoubleSide, MathUtils, PlaneGeometry } from 'three'
import { PASSWORD } from '../config.ts'
import { FrameHotspot } from './FrameHotspot.tsx'
import { frameView, NOTE, TILT } from './layout.ts'

const SIZE = NOTE.size
const CURL = 0.055

/** Écrit en biais, en montant : six caractères tiennent ainsi dans la largeur du papier. */
const PASSWORD_TILT = MathUtils.degToRad(30)
const PASSWORD_SIZE = SIZE * 0.29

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

/** Mot de passe écrit sur un papier jaune : un clic s'en approche pour le lire. */
export function StickyNote() {
  const aspect = useThree((s) => s.size.width / s.size.height)
  const paper = useMemo(() => createCurledPaper(), [])

  return (
    <group position={frameView('note', aspect).center} rotation={[-TILT, 0, NOTE.roll]}>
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
      <FrameHotspot name="note" size={[SIZE, SIZE, CURL * 2]} position-z={CURL / 2} />
    </group>
  )
}
