import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { easing } from 'maath'
import { CanvasTexture, MathUtils, type Group } from 'three'
import { makeCanvas } from '../lib/textures.ts'
import { usePointer } from '../lib/usePointer.ts'
import { TABLE_Y } from './layout.ts'
import { MOUSE, type MouseRig } from './mouseRig.ts'

/** Course de chaque côté, vers l'avant et l'arrière, et rotation dans les coins. */
const REACH = { x: 0.09, z: 0.06, turn: 0.09 }
/** Débord du flou de l'ombre autour du boîtier. */
const SPREAD = 0.1
const SHADOW = { width: MOUSE.width + SPREAD * 2, length: MOUSE.length + SPREAD * 2 }

/** Ombre douce d'un rectangle : pleine sous le boîtier, elle s'efface sur `SPREAD`. */
function createShadowTexture() {
  const [width, height] = [96, 128]
  const { canvas, ctx } = makeCanvas(width, height)
  const image = ctx.createImageData(width, height)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = Math.abs((x + 0.5) / width - 0.5) * SHADOW.width - MOUSE.width / 2 + 0.03
      const dy = Math.abs((y + 0.5) / height - 0.5) * SHADOW.length - MOUSE.length / 2 + 0.03
      const distance = Math.hypot(Math.max(dx, 0), Math.max(dy, 0))
      const strength = 1 - MathUtils.smoothstep(distance, 0, SPREAD + 0.03)
      image.data[(y * width + x) * 4 + 3] = strength * 255
    }
  }
  ctx.putImageData(image, 0, 0)
  return new CanvasTexture(canvas)
}

/**
 * La souris du Macintosh suit le curseur du visiteur. Elle porte sa propre ombre : celles de la
 * scène ne sont calculées qu'une fois.
 */
export function MacMouse({ rig }: { rig: MouseRig }) {
  const pointer = usePointer()
  const place = useRef({ x: 0, z: 0, turn: 0 })
  const shadow = useRef<Group>(null!)
  const texture = useMemo(() => createShadowTexture(), [])

  useFrame((_, delta) => {
    const { x, y } = pointer.current
    const dt = Math.min(delta, 0.1)
    // Un léger retard, comme une main qui suit ; le poignet la fait pivoter un peu.
    const moved = [
      easing.damp(place.current, 'x', x * REACH.x, 0.14, dt),
      easing.damp(place.current, 'z', -y * REACH.z, 0.14, dt),
      easing.damp(place.current, 'turn', -x * REACH.turn, 0.2, dt),
    ].some(Boolean)
    if (!moved) return
    rig.move(place.current.x, place.current.z, place.current.turn)
    shadow.current.position.set(MOUSE.x + place.current.x, TABLE_Y, MOUSE.z + place.current.z)
    shadow.current.rotation.y = place.current.turn
  })

  return (
    <group ref={shadow} position={[MOUSE.x, TABLE_Y, MOUSE.z]}>
      {/* Décalée vers la droite, à l'opposé de la lampe */}
      <mesh position={[0.035, 0.003, -0.01]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[SHADOW.width, SHADOW.length]} />
        <meshBasicMaterial
          color="#120804"
          map={texture}
          transparent
          opacity={0.6}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
