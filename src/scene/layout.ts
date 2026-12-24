import { MathUtils, Vector3 } from 'three'

/** Dimensions partagées par la scène et la caméra, calées sur le modèle du Macintosh. */
export const TABLE_Y = -1
export const WALL_Z = -1.6

/** Recul de l'ordinateur sur la table, pour voir le clavier en entier. */
export const COMPUTER_Z = -0.1

/** La façade du modèle est légèrement inclinée vers l'arrière. */
export const TILT = MathUtils.degToRad(2.67)
/** Ouverture du boîtier, mesurée sur le contour de la vitre du modèle. */
export const SCREEN = { width: 1.147, height: 0.825, y: 0.334, z: COMPUTER_Z + 0.653 }

/** Profondeur de la façade inclinée à une hauteur donnée. */
export const faceZ = (y: number) =>
  COMPUTER_Z + 0.687 - (y - 0.443) * Math.tan(TILT)

export const FOV = 35
const HALF_FOV_TAN = Math.tan(MathUtils.degToRad(FOV / 2))

/** Fenêtre étroite (téléphone tenu à la verticale). */
export const isNarrow = (aspect: number) => aspect < 0.8

/** Demi-largeur visible à une distance donnée de la caméra. */
export const halfWidthAt = (distance: number, aspect: number) =>
  distance * HALF_FOV_TAN * aspect

/** Recule la caméra sur les fenêtres étroites pour garder l'ordinateur et le sticky note. */
export const cameraDistance = (aspect: number) =>
  Math.max(5, 0.75 + (isNarrow(aspect) ? 0.9 : 1.15) / (HALF_FOV_TAN * aspect))

/** Distance entre l'œil et la dalle à laquelle l'écran remplit presque la fenêtre. */
export const readingDistance = (aspect: number) =>
  Math.max(
    (SCREEN.height * 1.16) / 2 / HALF_FOV_TAN,
    (SCREEN.width * 1.06) / 2 / (HALF_FOV_TAN * aspect),
  )

/** Lampe, à moitié hors cadre quelle que soit la largeur de la fenêtre. */
export const lampX = (aspect: number) =>
  -MathUtils.clamp(halfWidthAt(cameraDistance(aspect), aspect), 1.75, 3.8)

/** Cadre photo : tourné vers le visiteur et un peu penché en arrière. */
export const PHOTO = {
  size: 0.64,
  /** Hauteur du centre au-dessus de la table. */
  height: 0.41,
  z: -0.3,
  yaw: 0.22,
  tilt: 0.1,
}

/** À mi-chemin entre le pied de la lampe et l'ordinateur. */
export function photoCenter(aspect: number) {
  const lampEdge = lampX(aspect) + 0.35
  const computerEdge = -0.82
  return new Vector3((lampEdge + computerEdge) / 2, TABLE_Y + PHOTO.height, PHOTO.z)
}

/** Distance à laquelle le cadre occupe un peu plus de la moitié de la fenêtre. */
export const photoDistance = (aspect: number) =>
  PHOTO.size / 2 / HALF_FOV_TAN / Math.min(0.56, 0.8 * aspect)
