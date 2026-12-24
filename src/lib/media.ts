const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const coarsePointer = window.matchMedia('(pointer: coarse)')

export const prefersReducedMotion = () => reducedMotion.matches

/** Vrai quand on utilise l'écran au doigt, sans souris ni pavé tactile. */
export const isTouch = () => coarsePointer.matches
