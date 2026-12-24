/** Dimensions partagées par la scène et la caméra. L'ordinateur est centré sur l'origine. */
export const TABLE_Y = -1
export const WALL_Z = -1.6
export const FACE_Z = 0.75
export const SCREEN = { width: 1.2, height: 0.9, y: 0.25, z: 0.68, radius: 0.07 }

export const FOV = 35
const HALF_FOV_TAN = Math.tan(((FOV / 2) * Math.PI) / 180)

/** Demi-largeur visible à une distance donnée de la caméra. */
export const halfWidthAt = (distance: number, aspect: number) =>
  distance * HALF_FOV_TAN * aspect

/** Recule la caméra sur les fenêtres étroites pour garder l'ordinateur et le sticky note. */
export const cameraDistance = (aspect: number) =>
  Math.max(5, FACE_Z + 1.15 / (HALF_FOV_TAN * aspect))

/** Distance à laquelle l'écran remplit presque la fenêtre, pour lire le CV. */
export const readingDistance = (aspect: number) =>
  SCREEN.z +
  Math.max(
    (SCREEN.height * 1.22) / 2 / HALF_FOV_TAN,
    (SCREEN.width * 1.1) / 2 / (HALF_FOV_TAN * aspect),
  )
