import { useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { Euler, Group, Matrix4, Mesh, MeshStandardMaterial, Quaternion, Vector3, type Object3D } from 'three'
import { MODEL } from '../data/files.ts'
import { assetUrl } from '../store/loading.ts'
import { createKeyboard, useTyping } from './keyboard.ts'
import { COMPUTER_Z, SCREEN, TABLE_Y, TILT } from './layout.ts'
import { MacMouse } from './MacMouse.tsx'
import { createMouseRig } from './mouseRig.ts'
import { Screen } from './Screen.tsx'
import { Stickers } from './Stickers.tsx'
import { StickyNote } from './StickyNote.tsx'

/** Amène le modèle à 2 unités de haut. */
const SCALE = 2.0608

/** Éclaircit le plastique, un peu terne sous une lumière tamisée. */
const BRIGHTNESS = 1.3

const SCREEN_FRAME = new Matrix4().compose(
  new Vector3(0, SCREEN.y, SCREEN.z),
  new Quaternion().setFromEuler(new Euler(-TILT, 0, 0)),
  new Vector3(1, 1, 1),
)

/**
 * Pose le modèle sur la table et en détache la vitre, exprimée dans le repère de l'écran, et les
 * touches du clavier.
 */
function prepareModel(source: Object3D) {
  const model = new Group()
  model.add(source.clone())
  model.position.set(0, TABLE_Y, COMPUTER_Z)
  // Le modèle d'origine tourne le dos au visiteur.
  model.rotation.y = Math.PI
  model.scale.setScalar(SCALE)
  model.updateMatrixWorld(true)
  model.traverse((object) => {
    object.castShadow = true
    object.receiveShadow = true
    if (object instanceof Mesh && object.material instanceof MeshStandardMaterial)
      object.material.color.setScalar(BRIGHTNESS)
  })

  const pane = model.getObjectByName('glass')
  if (!(pane instanceof Mesh)) throw new Error('Vitre absente du modèle')
  const glass = pane.geometry
    .clone()
    .applyMatrix4(SCREEN_FRAME.clone().invert().multiply(pane.matrixWorld))
  pane.removeFromParent()

  const keys = model.getObjectByName('Keyboard_low')?.getObjectByProperty('type', 'Mesh')
  if (!(keys instanceof Mesh)) throw new Error('Clavier absent du modèle')
  // Copie : les touches bougent, le modèle en cache reste intact.
  keys.geometry = keys.geometry.clone()

  const mouse = model.getObjectByName('Mouse_low')?.getObjectByProperty('type', 'Mesh')
  if (!(mouse instanceof Mesh)) throw new Error('Souris absente du modèle')
  return {
    model,
    glass,
    keyboard: createKeyboard(keys.geometry),
    mouse: createMouseRig(mouse),
  }
}

export function Computer() {
  const { scene } = useGLTF(assetUrl(MODEL), false)
  const { model, glass, keyboard, mouse } = useMemo(() => prepareModel(scene), [scene])
  useTyping(keyboard)

  return (
    <group>
      <primitive object={model} />
      <MacMouse rig={mouse} />
      <Screen glass={glass} />
      <Stickers />
      <StickyNote />
    </group>
  )
}
