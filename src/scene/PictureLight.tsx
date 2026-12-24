import { useMemo } from 'react'
import { CatmullRomCurve3, DoubleSide, Object3D, Vector3 } from 'three'
import { BRASS } from './materials.ts'

/** Avancée du réflecteur par rapport au mur, et hauteur au-dessus de la platine. */
const REACH = 0.25
const RISE = 0.05
const LENGTH = 0.56
const RADIUS = 0.036

/** Bras en laiton : part du mur, monte un peu puis plonge vers le réflecteur. */
const ARM = new CatmullRomCurve3([
  new Vector3(0, 0, 0),
  new Vector3(0, 0.045, 0.07),
  new Vector3(0, 0.075, 0.16),
  new Vector3(0, RISE + RADIUS * 0.8, REACH),
])

/**
 * Applique de tableau mid-century en laiton, posée au mur. L'origine est la platine ;
 * `aim` est la hauteur du point éclairé, comptée depuis elle.
 */
export function PictureLight({ y, aim }: { y: number; aim: number }) {
  const target = useMemo(() => new Object3D(), [])

  return (
    <group position-y={y}>
      <mesh rotation-x={Math.PI / 2} castShadow receiveShadow>
        <cylinderGeometry args={[0.042, 0.048, 0.018, 32]} />
        <meshStandardMaterial {...BRASS} />
      </mesh>
      <mesh castShadow>
        <tubeGeometry args={[ARM, 32, 0.0075, 12]} />
        <meshStandardMaterial {...BRASS} />
      </mesh>

      {/* Réflecteur : demi-cylindre ouvert vers le bas et le mur */}
      <group position={[0, RISE, REACH]} rotation-x={0.4}>
        <mesh rotation-z={Math.PI / 2} castShadow>
          <cylinderGeometry args={[RADIUS, RADIUS, LENGTH, 32, 1, true, 0, Math.PI]} />
          <meshStandardMaterial {...BRASS} side={DoubleSide} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position-x={(side * LENGTH) / 2}
            rotation-y={(side * Math.PI) / 2}
          >
            <circleGeometry args={[RADIUS, 32, 0, Math.PI]} />
            <meshStandardMaterial {...BRASS} side={DoubleSide} />
          </mesh>
        ))}
        {/* Tube allumé */}
        <mesh rotation-z={Math.PI / 2} position-y={0.004}>
          <cylinderGeometry args={[0.014, 0.014, LENGTH - 0.05, 16]} />
          <meshStandardMaterial color="#000" emissive="#ffc861" emissiveIntensity={1.6} />
        </mesh>
      </group>

      {/* Sans ombre portée : elle ne ferait que dédoubler celle du cadre */}
      <primitive object={target} position={[0, aim, 0]} />
      <spotLight
        position={[0, RISE - 0.02, REACH + 0.06]}
        target={target}
        color="#ffc670"
        intensity={1.15}
        distance={3}
        angle={1.02}
        penumbra={1}
      />
    </group>
  )
}
