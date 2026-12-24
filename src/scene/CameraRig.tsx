import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { easing } from 'maath'
import { MathUtils, Vector3 } from 'three'
import { prefersReducedMotion } from '../lib/media.ts'
import { isZoomedOnPhoto } from '../store/gaze.ts'
import { useSession } from '../store/session.ts'
import {
  cameraDistance,
  halfWidthAt,
  PHOTO,
  photoCenter,
  photoDistance,
  readingDistance,
  SCREEN,
  TILT,
} from './layout.ts'

const EYE_Y = 0.35
const REST_PITCH = -0.08
const MAX_YAW = MathUtils.degToRad(6)
const MAX_PITCH = MathUtils.degToRad(3)
/** Part du mouvement conservée pendant la lecture du CV. */
const READING_MOTION = 0.15
const EDGE_MARGIN = MathUtils.degToRad(1)

/** Place de l'œil face à la photo. */
function photoViewpoint(aspect: number) {
  const { yaw, tilt } = PHOTO
  const outwards = new Vector3(
    Math.sin(yaw) * Math.cos(tilt),
    Math.sin(tilt),
    Math.cos(yaw) * Math.cos(tilt),
  )
  return photoCenter(aspect).addScaledVector(outwards, photoDistance(aspect))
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
  const head = useRef({ x: 0, y: 0, focus: 0, photo: 0 })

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
    const photoTarget = isZoomedOnPhoto() ? 1 : 0
    if (prefersReducedMotion()) {
      head.current.focus = target
      head.current.photo = photoTarget
    } else {
      easing.damp(head.current, 'focus', target, 0.55, dt)
      easing.damp(head.current, 'photo', photoTarget, 0.45, dt)
    }

    // Une fois connecté, on se penche face à la dalle et la tête bouge moins.
    const { focus, photo } = head.current
    const motion = MathUtils.lerp(1, READING_MOTION, Math.max(focus, photo))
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

    // Un clic sur la photo : on s'en approche, face à elle.
    camera.position.lerp(photoViewpoint(aspect), photo)
    camera.rotation.x = MathUtils.lerp(camera.rotation.x, -PHOTO.tilt + y * MAX_PITCH, photo)
    camera.rotation.y = MathUtils.lerp(camera.rotation.y, PHOTO.yaw - x * MAX_YAW, photo)
  })

  return null
}
