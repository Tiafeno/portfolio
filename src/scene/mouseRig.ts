import { BufferGeometry, MathUtils, Mesh, Vector3 } from 'three'

/** Centre du boîtier de la souris sur la table, mesuré sur le modèle. */
export const MOUSE = { x: 1.695, z: 1.13, width: 0.286, length: 0.457 }

/**
 * Profondeurs entre lesquelles le câble se courbe. Plus loin, il est immobile : il passe tout
 * près du sous-verre de la tasse.
 */
const CABLE_BEND = { from: 0.36, to: 0.87 }

/**
 * Souris du modèle, que l'on peut déplacer sur la table : le câble suit de plus en plus en
 * approchant du boîtier. `mesh` doit être à sa place définitive dans la scène.
 */
export function createMouseRig(mesh: Mesh) {
  // Copie : la souris bouge, le modèle en cache reste intact.
  const geometry = mesh.geometry.clone()
  const { position } = geometry.attributes
  const index = geometry.index!
  const toLocal = mesh.matrixWorld.clone().invert()

  const weights = new Float32Array(position.count)
  const moving: { vertex: number; rest: Vector3 }[] = []
  for (let i = 0; i < position.count; i++) {
    const rest = new Vector3().fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld)
    weights[i] = MathUtils.smoothstep(rest.z, CABLE_BEND.from, CABLE_BEND.to)
    if (weights[i] > 0) moving.push({ vertex: i, rest })
  }

  // Les ombres sont figées : la partie mobile n'en projette pas, sinon elle resterait sur place.
  const still: number[] = []
  const mobile: number[] = []
  for (let i = 0; i < index.count; i += 3) {
    const corners = [index.getX(i), index.getX(i + 1), index.getX(i + 2)]
    const group = corners.some((corner) => weights[corner] > 0) ? mobile : still
    group.push(...corners)
  }
  geometry.setIndex(still)
  mesh.geometry = geometry

  // Mêmes sommets, autre découpage : une seule mise à jour déplace les deux morceaux.
  const mobileGeometry = new BufferGeometry()
  mobileGeometry.attributes = geometry.attributes
  mobileGeometry.setIndex(mobile)
  const mobileMesh = new Mesh(mobileGeometry, mesh.material)
  mobileMesh.receiveShadow = true
  mesh.add(mobileMesh)

  const point = new Vector3()
  return {
    /** Décalage par rapport à la place d'origine, et rotation à plat autour du boîtier. */
    move(x: number, z: number, turn: number) {
      for (const { vertex, rest } of moving) {
        const weight = weights[vertex]
        const angle = turn * weight
        const [dx, dz] = [rest.x - MOUSE.x, rest.z - MOUSE.z]
        point.set(
          MOUSE.x + dx * Math.cos(angle) + dz * Math.sin(angle) + x * weight,
          rest.y,
          MOUSE.z - dx * Math.sin(angle) + dz * Math.cos(angle) + z * weight,
        )
        point.applyMatrix4(toLocal)
        position.setXYZ(vertex, point.x, point.y, point.z)
      }
      position.needsUpdate = true
    },
  }
}

export type MouseRig = ReturnType<typeof createMouseRig>
