import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { easing } from 'maath'
import { MathUtils } from 'three'
import { cameraDistance, FACE_Z, halfWidthAt, SCREEN } from './layout.ts'

const EYE_Y = 0.35
const REST_PITCH = -0.07
const MAX_YAW = MathUtils.degToRad(6)
const MAX_PITCH = MathUtils.degToRad(3)
const EDGE_MARGIN = MathUtils.degToRad(1)

/** Rotation maximale qui laisse l'écran entier dans le cadre. */
function yawLimit(distance: number, aspect: number) {
  const halfView = Math.atan(halfWidthAt(1, aspect))
  const halfScreen = Math.atan(SCREEN.width / 2 / (distance - FACE_Z))
  return MathUtils.clamp(halfView - halfScreen - EDGE_MARGIN, 0, MAX_YAW)
}

/** La caméra suit la souris comme une tête qui tourne : un peu de rotation, un peu de recul. */
export function CameraRig() {
  const pointer = useRef({ x: 0, y: 0 })
  const head = useRef({ x: 0, y: 0 })

  useEffect(() => {
    // Écoute la fenêtre plutôt que le canvas : l'interface HTML de l'écran
    // interceptera les événements du pointeur.
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const follow = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || reducedMotion.matches) return
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = 1 - (event.clientY / window.innerHeight) * 2
    }
    const recenter = () => {
      pointer.current.x = 0
      pointer.current.y = 0
    }
    window.addEventListener('pointermove', follow)
    document.documentElement.addEventListener('pointerleave', recenter)
    return () => {
      window.removeEventListener('pointermove', follow)
      document.documentElement.removeEventListener('pointerleave', recenter)
    }
  }, [])

  useFrame(({ camera, size }, delta) => {
    const dt = Math.min(delta, 0.1)
    const aspect = size.width / size.height
    const distance = cameraDistance(aspect)
    easing.damp(head.current, 'x', pointer.current.x, 0.35, dt)
    easing.damp(head.current, 'y', pointer.current.y, 0.35, dt)

    const { x, y } = head.current
    camera.position.set(x * 0.12, EYE_Y + y * 0.08, distance)
    camera.rotation.set(
      REST_PITCH + y * MAX_PITCH,
      -x * yawLimit(distance, aspect),
      0,
      'YXZ',
    )
  })

  return null
}
