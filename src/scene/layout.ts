import { MathUtils } from 'three'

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
