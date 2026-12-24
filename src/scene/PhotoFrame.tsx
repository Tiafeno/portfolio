import { useEffect, useMemo } from 'react'
import { RoundedBox, useCursor, useTexture } from '@react-three/drei'
import { useThree, type ThreeEvent } from '@react-three/fiber'
import { Color, ExtrudeGeometry, Path, Shape, SRGBColorSpace } from 'three'
import { traceRoundedRect } from '../lib/shapes.ts'
import { hoverPhoto, leavePhoto, togglePhoto, useGaze } from '../store/gaze.ts'
import { PHOTO, photoCenter, TABLE_Y } from './layout.ts'

const URL = '/photo.jpg'
const BORDER = 0.034
const MAT = 0.045
const BEVEL = 0.008
const DEPTH = 0.024
/** Côté de l'ouverture du cadre, puis de la photo dans son passe-partout. */
const OPENING = PHOTO.size - BORDER * 2
const PICTURE = OPENING - MAT * 2

const POST_X = PHOTO.size / 2 + 0.03
const BASE_HEIGHT = 0.028
const POST_HEIGHT = PHOTO.height + 0.05 - BASE_HEIGHT

const WALNUT = { color: '#5b3420', roughness: 0.42 }
const BRASS = { color: '#c89b4a', metalness: 0.9, roughness: 0.3 }

const PICTURE_TINT = new Color(1.35, 1.35, 1.4)

function createMoulding() {
  const outer = PHOTO.size - BEVEL * 2
  const inner = OPENING + BEVEL * 2
  const shape = new Shape()
  traceRoundedRect(shape, outer, outer, 0.02)
  const opening = new Path()
  traceRoundedRect(opening, inner, inner, 0.01)
  shape.holes.push(opening)
  return new ExtrudeGeometry(shape, {
    depth: DEPTH,
    bevelSize: BEVEL,
    bevelThickness: BEVEL,
    bevelSegments: 4,
    curveSegments: 10,
  })
}

/** Montant fuselé en noyer, avec le pivot en laiton qui retient le cadre. */
function Post({ side }: { side: 1 | -1 }) {
  return (
    <group position-x={side * POST_X}>
      <mesh position-y={BASE_HEIGHT + POST_HEIGHT / 2} castShadow receiveShadow>
        <cylinderGeometry args={[0.009, 0.017, POST_HEIGHT, 20]} />
        <meshStandardMaterial {...WALNUT} />
      </mesh>
      <mesh position={[side * -0.016, PHOTO.height, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.006, 0.006, 0.05, 12]} />
        <meshStandardMaterial {...BRASS} />
      </mesh>
      <mesh position={[side * 0.016, PHOTO.height, 0]} castShadow>
        <sphereGeometry args={[0.015, 20, 14]} />
        <meshStandardMaterial {...BRASS} />
      </mesh>
    </group>
  )
}

/**
 * Cadre mid-century posé entre la lampe et l'ordinateur. Le survol y fait la mise au point ;
 * un clic s'en approche, le suivant, n'importe où, revient à la vue d'ensemble.
 */
export function PhotoFrame() {
  const aspect = useThree((s) => s.size.width / s.size.height)
  const maxAnisotropy = useThree((s) => s.gl.capabilities.getMaxAnisotropy())
  const picture = useTexture(URL, (texture) => {
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = maxAnisotropy
  })
  const moulding = useMemo(() => createMoulding(), [])
  const { hovered, zoomed } = useGaze()
  useCursor(hovered && !zoomed, 'zoom-in')
  useCursor(zoomed, 'zoom-out')

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') leavePhoto()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      window.removeEventListener('keydown', closeOnEscape)
      leavePhoto()
    }
  }, [])

  // Au déplacement plutôt qu'à l'entrée : après un retour en arrière, la souris peut déjà
  // se trouver sur le cadre.
  const follow = (event: ThreeEvent<PointerEvent>) => {
    if (event.pointerType !== 'touch') hoverPhoto(true)
  }

  const { x, z } = photoCenter(aspect)

  return (
    <group position={[x, TABLE_Y, z]} rotation-y={PHOTO.yaw}>
      <RoundedBox
        args={[POST_X * 2 + 0.07, BASE_HEIGHT, 0.13]}
        radius={0.01}
        position-y={BASE_HEIGHT / 2}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial {...WALNUT} />
      </RoundedBox>
      <Post side={-1} />
      <Post side={1} />

      <group position-y={PHOTO.height} rotation-x={-PHOTO.tilt}>
        <mesh geometry={moulding} position-z={-DEPTH / 2} castShadow receiveShadow>
          <meshStandardMaterial {...WALNUT} />
        </mesh>
        <mesh position-z={-0.006} castShadow receiveShadow>
          <boxGeometry args={[OPENING + 0.01, OPENING + 0.01, 0.012]} />
          <meshStandardMaterial color="#e9dfc8" roughness={0.95} />
        </mesh>
        <mesh position-z={0.0015} receiveShadow>
          <planeGeometry args={[PICTURE, PICTURE]} />
          {/* Éclaircie : la lumière tamisée de la pièce assombrit les visages */}
          <meshStandardMaterial map={picture} color={PICTURE_TINT} roughness={0.5} />
        </mesh>
      </group>

      {/* Zone sensible, un peu plus large que le cadre */}
      <mesh
        position-y={PHOTO.height}
        onPointerMove={follow}
        onPointerOut={() => hoverPhoto(false)}
        onClick={togglePhoto}
      >
        <boxGeometry args={[PHOTO.size + 0.14, PHOTO.height * 2, 0.16]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} />
      </mesh>
    </group>
  )
}

useTexture.preload(URL)
