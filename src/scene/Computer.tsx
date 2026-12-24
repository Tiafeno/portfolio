import { useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { Mesh, MeshStandardMaterial, type Object3D } from 'three'
import { TABLE_Y } from './layout.ts'
import { Screen } from './Screen.tsx'
import { StickyNote } from './StickyNote.tsx'

/** « Macintosh Classic » par Charlie (Poly Pizza), CC BY 3.0 : voir public/models/CREDITS.md. */
const MODEL = '/models/macintosh-classic.glb'
/** Amène le modèle à 2 unités de haut. */
const SCALE = 28.57
/** Image d'origine de l'écran, remplacée par notre propre dalle. */
const HIDDEN = ['face', 'face_shadow']

/** Matériaux du creux de l'écran d'origine (le premier sert aussi à la fente de disquette). */
const RECESS_MATERIALS = ['M_lam_darkgrey', 'M_screen_blue']
/** En unités du modèle : bas du creux, et recul qui le cache derrière notre dalle. */
const RECESS_BOTTOM = 0.03
const RECESS_SHIFT = 0.008

function pushBackRecess(mesh: Mesh) {
  const geometry = mesh.geometry.clone()
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    if (position.getY(i) > RECESS_BOTTOM) position.setZ(i, position.getZ(i) - RECESS_SHIFT)
  }
  mesh.geometry = geometry
}

function prepareModel(source: Object3D) {
  const model = source.clone()
  for (const name of HIDDEN) model.getObjectByName(name)?.removeFromParent()
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return
    object.castShadow = true
    object.receiveShadow = true
    if (object.material instanceof MeshStandardMaterial) {
      object.material.metalness = 0
      object.material.roughness = 0.6
      if (RECESS_MATERIALS.includes(object.material.name)) pushBackRecess(object)
    }
  })
  return model
}

export function Computer() {
  const { scene } = useGLTF(MODEL, false)
  const model = useMemo(() => prepareModel(scene), [scene])

  return (
    <group>
      <primitive object={model} position={[0, TABLE_Y, 0]} scale={SCALE} />
      <Screen />
      <StickyNote />
    </group>
  )
}

useGLTF.preload(MODEL, false)
