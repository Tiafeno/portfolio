import { useEffect } from 'react'
import { useCursor } from '@react-three/drei'
import type { ThreeElements, ThreeEvent } from '@react-three/fiber'
import {
  hoverFrame,
  leaveFrames,
  toggleFrame,
  unhoverFrame,
  useGaze,
  type FrameName,
} from '../store/gaze.ts'

type FrameHotspotProps = ThreeElements['mesh'] & {
  name: FrameName
  size: [number, number, number]
}

/**
 * Zone sensible d'un cadre ou du sticky note. Le survol y fait la mise au point ; un clic s'en approche, le
 * suivant, n'importe où, revient à la vue d'ensemble.
 */
export function FrameHotspot({ name, size, ...props }: FrameHotspotProps) {
  const hovered = useGaze((s) => s.hovered === name && !s.zoomed)
  const zoomed = useGaze((s) => s.zoomed === name)
  useCursor(hovered, 'zoom-in')
  useCursor(zoomed, 'zoom-out')

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') leaveFrames()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      window.removeEventListener('keydown', closeOnEscape)
      leaveFrames()
    }
  }, [])

  // Au déplacement plutôt qu'à l'entrée : après un retour en arrière, la souris peut déjà
  // se trouver sur le cadre.
  const follow = (event: ThreeEvent<PointerEvent>) => {
    if (event.pointerType !== 'touch') hoverFrame(name)
  }

  return (
    <mesh
      {...props}
      onPointerMove={follow}
      onPointerOut={() => unhoverFrame(name)}
      onClick={() => toggleFrame(name)}
    >
      <boxGeometry args={size} />
      <meshBasicMaterial colorWrite={false} depthWrite={false} />
    </mesh>
  )
}
