import { create } from 'zustand'
import { useSession } from './session.ts'

/** Attention portée à la photo : le survol y fait la mise au point, le clic s'en approche. */
export const useGaze = create(() => ({ hovered: false, zoomed: false }))

/** Devant le CV, la photo est hors champ : on l'ignore. */
const canLook = () => useSession.getState().phase !== 'desktop'

export function hoverPhoto(hovered: boolean) {
  if (useGaze.getState().hovered !== hovered) useGaze.setState({ hovered })
}

export function leavePhoto() {
  const { hovered, zoomed } = useGaze.getState()
  if (hovered || zoomed) useGaze.setState({ hovered: false, zoomed: false })
}

export function togglePhoto() {
  if (useGaze.getState().zoomed) leavePhoto()
  else if (canLook()) useGaze.setState({ zoomed: true })
}

export const isZoomedOnPhoto = () => canLook() && useGaze.getState().zoomed

export function isPhotoInFocus() {
  const { hovered, zoomed } = useGaze.getState()
  return canLook() && (hovered || zoomed)
}
