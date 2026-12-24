import { create } from 'zustand'
import { useSession } from './session.ts'

/** Ce que l'on peut regarder de près : les deux cadres et le sticky note du mot de passe. */
export type FrameName = 'photo' | 'certificate' | 'note'

type Gaze = { hovered: FrameName | null; zoomed: FrameName | null }

/** Le survol d'un cadre y fait la mise au point, le clic s'en approche. */
export const useGaze = create<Gaze>()(() => ({ hovered: null, zoomed: null }))

/** Devant le CV, les cadres sont hors champ : on les ignore. */
const canLook = () => useSession.getState().phase !== 'desktop'

export function hoverFrame(name: FrameName) {
  if (useGaze.getState().hovered !== name) useGaze.setState({ hovered: name })
}

/** Ne touche pas au survol si la souris est déjà passée sur l'autre cadre. */
export function unhoverFrame(name: FrameName) {
  if (useGaze.getState().hovered === name) useGaze.setState({ hovered: null })
}

export function leaveFrames() {
  const { hovered, zoomed } = useGaze.getState()
  if (hovered || zoomed) useGaze.setState({ hovered: null, zoomed: null })
}

/** S'approche du cadre, ou revient à la vue d'ensemble si l'on est déjà devant l'un d'eux. */
export function toggleFrame(name: FrameName) {
  if (useGaze.getState().zoomed) leaveFrames()
  else if (canLook()) useGaze.setState({ zoomed: name })
}

export const zoomedFrame = () => (canLook() ? useGaze.getState().zoomed : null)

export function frameInFocus() {
  const { hovered, zoomed } = useGaze.getState()
  return canLook() ? (zoomed ?? hovered) : null
}
