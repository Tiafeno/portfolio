import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { easing } from 'maath'
import { MathUtils, Vector3 } from 'three'
import { prefersReducedMotion } from '../lib/media.ts'
import { arrival } from '../store/arrival.ts'
import { zoomedFrame, type FrameName } from '../store/gaze.ts'
import { useSession } from '../store/session.ts'
import {
  cameraDistance,
  EYE_Y,
  frameView,
  halfWidthAt,
  readingDistance,
  REST_PITCH,
  SCREEN,
  TILT,
} from './layout.ts'

const FRAMES: FrameName[] = ['photo', 'certificate', 'note']
const MAX_YAW = MathUtils.degToRad(6)
const MAX_PITCH = MathUtils.degToRad(3)
/** Recul et hauteur de la caméra au début de l'arrivée. */
const ARRIVAL = { back: 1.3, up: 0.16 }
/** Part du mouvement conservée pendant la lecture du CV. */
const READING_MOTION = 0.15
const EDGE_MARGIN = MathUtils.degToRad(1)

/** Place de l'œil face à un cadre. */
function viewpoint({ center, yaw, tilt, lift, distance }: ReturnType<typeof frameView>) {
  const outwards = new Vector3(
    Math.sin(yaw) * Math.cos(tilt),
    Math.sin(tilt),
    Math.cos(yaw) * Math.cos(tilt),
  )
  center.y += lift
  return center.addScaledVector(outwards, distance)
}

/** Rotation maximale qui laisse l'écran entier dans le cadre. */
function yawLimit(distance: number, aspect: number) {
  const halfView = Math.atan(halfWidthAt(1, aspect))
  const halfScreen = Math.atan(SCREEN.width / 2 / distance)
  return MathUtils.clamp(halfView - halfScreen - EDGE_MARGIN, 0, MAX_YAW)
}

/**
 * La caméra suit la souris comme une tête qui tourne : un peu de rotation, un peu de recul.
 * Au doigt, ou si les animations sont réduites, elle reste fixe.
 */
export function CameraRig() {
  const pointer = useRef({ x: 0, y: 0 })
  const head = useRef({ x: 0, y: 0, focus: 0, photo: 0, certificate: 0, note: 0 })

  useEffect(() => {
    // Écoute la fenêtre plutôt que le canvas : l'interface HTML de l'écran
    // intercepte les événements du pointeur.
    const follow = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || prefersReducedMotion()) return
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
    const target = useSession.getState().phase === 'desktop' ? 1 : 0
    easing.damp(head.current, 'x', pointer.current.x, 0.35, dt)
    easing.damp(head.current, 'y', pointer.current.y, 0.35, dt)
    const still = prefersReducedMotion()
    if (still) head.current.focus = target
    else easing.damp(head.current, 'focus', target, 0.55, dt)
    const zoomed = zoomedFrame()
    for (const name of FRAMES) {
      const share = name === zoomed ? 1 : 0
      if (still) head.current[name] = share
      else easing.damp(head.current, name, share, 0.45, dt)
    }

    // Une fois connecté, on se penche face à la dalle et la tête bouge moins.
    const { focus, photo, certificate, note } = head.current
    const motion = MathUtils.lerp(1, READING_MOTION, Math.max(focus, photo, certificate, note))
    const x = head.current.x * motion
    const y = head.current.y * motion
    const reading = readingDistance(aspect)
    const rest = cameraDistance(aspect)

    camera.position.set(
      x * 0.12,
      MathUtils.lerp(EYE_Y, SCREEN.y + Math.sin(TILT) * reading, focus) + y * 0.08,
      MathUtils.lerp(rest, SCREEN.z + Math.cos(TILT) * reading, focus),
    )
    camera.rotation.set(
      MathUtils.lerp(REST_PITCH, -TILT, focus) + y * MAX_PITCH,
      -x * yawLimit(MathUtils.lerp(rest - SCREEN.z, reading, focus), aspect),
      0,
      'YXZ',
    )
    camera.position.y += ARRIVAL.up * arrival.distance
    camera.position.z += ARRIVAL.back * arrival.distance

    // Un clic sur un cadre ou sur le sticky note : on s'en approche, face à lui.
    for (const name of FRAMES) {
      const share = head.current[name]
      const view = frameView(name, aspect)
      camera.position.lerp(viewpoint(view), share)
      camera.rotation.x = MathUtils.lerp(camera.rotation.x, -view.tilt + y * MAX_PITCH, share)
      camera.rotation.y = MathUtils.lerp(camera.rotation.y, view.yaw - x * MAX_YAW, share)
    }
  })

  return null
}
