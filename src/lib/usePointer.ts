import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from './media.ts'

/**
 * Position du curseur dans la page, de -1 à 1 sur chaque axe, vers la droite et vers le haut.
 * Reste au centre au doigt, ou si les animations sont réduites.
 */
export function usePointer() {
  const pointer = useRef({ x: 0, y: 0 })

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

  return pointer
}
