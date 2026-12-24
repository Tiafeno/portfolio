import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { easing } from 'maath'
import { MathUtils } from 'three'
import { useSession } from '../store/session.ts'
import { cameraDistance, FACE_Z, halfWidthAt, readingDistance, SCREEN } from './layout.ts'

const EYE_Y = 0.35
const REST_PITCH = -0.07
const MAX_YAW = MathUtils.degToRad(6)
const MAX_PITCH = MathUtils.degToRad(3)
/** Part du mouvement conservée pendant la lecture du CV. */
const READING_MOTION = 0.15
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
  const head = useRef({ x: 0, y: 0, focus: 0 })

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
    const reading = useSession.getState().phase === 'desktop'
    easing.damp(head.current, 'x', pointer.current.x, 0.35, dt)
    easing.damp(head.current, 'y', pointer.current.y, 0.35, dt)
    easing.damp(head.current, 'focus', reading ? 1 : 0, 0.55, dt)

    // Une fois connecté, on se penche vers l'écran et la tête bouge moins.
    const { focus } = head.current
    const motion = MathUtils.lerp(1, READING_MOTION, focus)
    const x = head.current.x * motion
    const y = head.current.y * motion
    const distance = MathUtils.lerp(cameraDistance(aspect), readingDistance(aspect), focus)

    camera.position.set(
      x * 0.12,
      MathUtils.lerp(EYE_Y, SCREEN.y, focus) + y * 0.08,
      distance,
    )
    camera.rotation.set(
      MathUtils.lerp(REST_PITCH, 0, focus) + y * MAX_PITCH,
      -x * yawLimit(distance, aspect),
      0,
      'YXZ',
    )
  })

  return null
}
