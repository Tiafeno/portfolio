import { MathUtils, Vector3 } from 'three'
import type { FrameName } from '../store/gaze.ts'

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

/** Fente du lecteur de disquette, mesurée sur le modèle. */
export const DRIVE = { x: 0.365, y: -0.351, z: COMPUTER_Z + 0.71 }

/** Bord avant du clavier. */
export const KEYBOARD_FRONT = { z: COMPUTER_Z + 1.78, height: 0.131 }

/** Hauteur de l'œil et inclinaison du regard dans la vue d'ensemble. */
export const EYE_Y = 0.35
export const REST_PITCH = -0.08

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

/** Cactus, contre le bord droit de la fenêtre mais jamais dans la tasse. */
export const cactusX = (aspect: number) =>
  MathUtils.clamp(halfWidthAt(cameraDistance(aspect) + 0.62, aspect) - 0.24, 2.5, 3)

/** Cadre photo : tourné vers le visiteur et un peu penché en arrière. */
export const PHOTO = {
  size: 0.64,
  /** Hauteur du centre au-dessus de la table. */
  height: 0.41,
  z: -0.3,
  yaw: 0.22,
  tilt: 0.1,
}

/** Certificat accroché au mur ; ses proportions suivent celles de l'image. */
export const CERTIFICATE = { width: 1.25, height: 0.745, mat: 0.04 }

/** Papier du mot de passe ; `roll` le colle un peu de travers. */
export const NOTE = { size: 0.28, roll: -0.07 }

/**
 * Collé sur le bord droit de l'ordinateur, dont il dépasse un peu.
 * Sur une fenêtre étroite, il reste sur la façade pour ne pas sortir du cadre.
 */
function noteCenter(aspect: number) {
  const y = -0.55
  return new Vector3(isNarrow(aspect) ? 0.56 : 0.73, y, faceZ(y) + 0.024)
}

/** À mi-chemin entre le pied de la lampe et l'ordinateur. */
function photoCenter(aspect: number) {
  const lampEdge = lampX(aspect) + 0.35
  const computerEdge = -0.82
  return new Vector3((lampEdge + computerEdge) / 2, TABLE_Y + PHOTO.height, PHOTO.z)
}

/** En haut à droite du mur ; sur une fenêtre étroite, au-dessus de l'ordinateur, à gauche du lien. */
function certificateCenter(aspect: number) {
  const z = WALL_Z + 0.022
  const distance = cameraDistance(aspect) - WALL_Z
  if (isNarrow(aspect)) {
    const wallTop =
      EYE_Y + distance * Math.tan(MathUtils.degToRad(FOV / 2) + REST_PITCH)
    return new Vector3(-0.45, Math.min(1.6, wallTop - CERTIFICATE.height / 2 - 0.2), z)
  }
  // Entre le bord de l'ordinateur, vu devant le mur, et celui de la fenêtre.
  const x = (1.2 + halfWidthAt(distance, aspect)) / 2
  return new Vector3(Math.min(x, 2.6), 0.82, z)
}

/** Distance à laquelle un cadre occupe la part voulue de la fenêtre. */
const fitDistance = (
  aspect: number,
  [width, height]: [number, number],
  share: { width: number; height: number },
) =>
  Math.max(height / share.height, width / (share.width * aspect)) / 2 / HALF_FOV_TAN

/**
 * Centre et orientation d'un cadre ou du sticky note, et distance d'où le regarder de près. `lift` remonte le
 * regard, pour garder l'applique du certificat dans l'image.
 */
export function frameView(name: FrameName, aspect: number) {
  if (name === 'photo')
    return {
      center: photoCenter(aspect),
      yaw: PHOTO.yaw,
      tilt: PHOTO.tilt,
      lift: 0,
      distance: fitDistance(aspect, [PHOTO.size, PHOTO.size], { width: 0.8, height: 0.56 }),
    }
  if (name === 'note')
    return {
      center: noteCenter(aspect),
      yaw: 0,
      // Un peu plus haut que la façade : le papier se décolle vers le haut.
      tilt: TILT + 0.1,
      lift: 0,
      // Léger zoom : l'ordinateur reste visible autour.
      distance: fitDistance(aspect, [NOTE.size, NOTE.size], { width: 0.45, height: 0.24 }),
    }
  return {
    center: certificateCenter(aspect),
    yaw: 0,
    tilt: 0,
    lift: 0.1,
    // Plus près que la photo : il y a du texte à lire.
    distance: fitDistance(aspect, [CERTIFICATE.width, CERTIFICATE.height], {
      width: 0.9,
      height: 0.66,
    }),
  }
}
