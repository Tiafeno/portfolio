import { useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { Euler, Group, Matrix4, Mesh, MeshStandardMaterial, Quaternion, Vector3, type Object3D } from 'three'
import { COMPUTER_Z, SCREEN, TABLE_Y, TILT } from './layout.ts'
import { Screen } from './Screen.tsx'
import { Stickers } from './Stickers.tsx'
import { StickyNote } from './StickyNote.tsx'

/** « Macintosh 128K » par Connor Wassall, CC BY 4.0 : voir public/models/CREDITS.md. */
const MODEL = '/models/macintosh-128k.glb'
/** Amène le modèle à 2 unités de haut. */
const SCALE = 2.0608

/** Éclaircit le plastique, un peu terne sous une lumière tamisée. */
const BRIGHTNESS = 1.3

const SCREEN_FRAME = new Matrix4().compose(
  new Vector3(0, SCREEN.y, SCREEN.z),
  new Quaternion().setFromEuler(new Euler(-TILT, 0, 0)),
  new Vector3(1, 1, 1),
)

/** Pose le modèle sur la table et en détache la vitre, exprimée dans le repère de l'écran. */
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
  return { model, glass }
}

export function Computer() {
  const { scene } = useGLTF(MODEL, false)
  const { model, glass } = useMemo(() => prepareModel(scene), [scene])

  return (
    <group>
      <primitive object={model} />
      <Screen glass={glass} />
      <Stickers />
      <StickyNote />
    </group>
  )
}

useGLTF.preload(MODEL, false)
