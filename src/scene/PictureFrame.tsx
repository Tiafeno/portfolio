import { useMemo, useRef } from 'react'
import { useTexture } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { easing } from 'maath'
import {
  ExtrudeGeometry,
  Path,
  Shape,
  SRGBColorSpace,
  type Color,
  type MeshStandardMaterial,
} from 'three'
import { traceRoundedRect } from '../lib/shapes.ts'
import { zoomedFrame, type FrameName } from '../store/gaze.ts'
import { WALNUT } from './materials.ts'

const BORDER = 0.034
const BEVEL = 0.008
const FRAME_DEPTH = 0.024

function createMoulding(width: number, height: number) {
  const shape = new Shape()
  traceRoundedRect(shape, width - BEVEL * 2, height - BEVEL * 2, 0.02)
  // Le biseau rétrécit l'ouverture : on le compense.
  const opening = new Path()
  const inset = (BORDER - BEVEL) * 2
  traceRoundedRect(opening, width - inset, height - inset, 0.01)
  shape.holes.push(opening)
  return new ExtrudeGeometry(shape, {
    depth: FRAME_DEPTH,
    bevelSize: BEVEL,
    bevelThickness: BEVEL,
    bevelSegments: 4,
    curveSegments: 10,
  })
}

type PictureFrameProps = {
  name: FrameName
  src: string
  width: number
  height: number
  /** Largeur du passe-partout. */
  mat: number
  /** Compense la lumière tamisée de la pièce. */
  tint: Color
  roughness: number
  /** Teinte vue de près, si elle diffère : l'œil s'habitue à la pénombre. */
  closeUpTint?: Color
}

/** Cadre en noyer, passe-partout crème et image, centré sur l'origine. */
export function PictureFrame({
  name,
  src,
  width,
  height,
  mat,
  tint,
  roughness,
  closeUpTint = tint,
}: PictureFrameProps) {
  const paper = useRef<MeshStandardMaterial>(null!)
  const maxAnisotropy = useThree((s) => s.gl.capabilities.getMaxAnisotropy())
  const picture = useTexture(src, (texture) => {
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = maxAnisotropy
  })
  const moulding = useMemo(() => createMoulding(width, height), [width, height])
  useFrame((_, delta) => {
    const goal = zoomedFrame() === name ? closeUpTint : tint
    easing.dampC(paper.current.color, goal, 0.4, Math.min(delta, 0.1))
  })

  const openingWidth = width - BORDER * 2
  const openingHeight = height - BORDER * 2

  return (
    <>
      <mesh geometry={moulding} position-z={-FRAME_DEPTH / 2} castShadow receiveShadow>
        <meshStandardMaterial {...WALNUT} />
      </mesh>
      <mesh position-z={-0.006} castShadow receiveShadow>
        <boxGeometry args={[openingWidth + 0.01, openingHeight + 0.01, 0.012]} />
        <meshStandardMaterial color="#e9dfc8" roughness={0.95} />
      </mesh>
      <mesh position-z={0.0015} receiveShadow>
        <planeGeometry args={[openingWidth - mat * 2, openingHeight - mat * 2]} />
        <meshStandardMaterial ref={paper} map={picture} roughness={roughness} />
      </mesh>
    </>
  )
}
