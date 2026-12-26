import { RoundedBox } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { Color } from 'three'
import { PHOTO_IMAGE } from '../data/files.ts'
import { assetUrl } from '../store/loading.ts'
import { FrameHotspot } from './FrameHotspot.tsx'
import { frameView, PHOTO, TABLE_Y } from './layout.ts'
import { BRASS, WALNUT } from './materials.ts'
import { PictureFrame } from './PictureFrame.tsx'

const TINT = new Color(1.35, 1.35, 1.4)

const POST_X = PHOTO.size / 2 + 0.03
const BASE_HEIGHT = 0.028
const POST_HEIGHT = PHOTO.height + 0.05 - BASE_HEIGHT

/** Montant fuselé en noyer, avec le pivot en laiton qui retient le cadre. */
function Post({ side }: { side: 1 | -1 }) {
  return (
    <group position-x={side * POST_X}>
      <mesh position-y={BASE_HEIGHT + POST_HEIGHT / 2} castShadow receiveShadow>
        <cylinderGeometry args={[0.009, 0.017, POST_HEIGHT, 20]} />
        <meshStandardMaterial {...WALNUT} />
      </mesh>
      <mesh position={[side * -0.016, PHOTO.height, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.006, 0.006, 0.05, 12]} />
        <meshStandardMaterial {...BRASS} />
      </mesh>
      <mesh position={[side * 0.016, PHOTO.height, 0]} castShadow>
        <sphereGeometry args={[0.015, 20, 14]} />
        <meshStandardMaterial {...BRASS} />
      </mesh>
    </group>
  )
}

/** Cadre mid-century posé entre la lampe et l'ordinateur. */
export function PhotoFrame() {
  const aspect = useThree((s) => s.size.width / s.size.height)
  const { x, z } = frameView('photo', aspect).center

  return (
    <group position={[x, TABLE_Y, z]} rotation-y={PHOTO.yaw}>
      <RoundedBox
        args={[POST_X * 2 + 0.07, BASE_HEIGHT, 0.13]}
        radius={0.01}
        position-y={BASE_HEIGHT / 2}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial {...WALNUT} />
      </RoundedBox>
      <Post side={-1} />
      <Post side={1} />

      <group position-y={PHOTO.height} rotation-x={-PHOTO.tilt}>
        <PictureFrame
          name="photo"
          src={assetUrl(PHOTO_IMAGE)}
          width={PHOTO.size}
          height={PHOTO.size}
          mat={0.045}
          tint={TINT}
          roughness={0.5}
        />
      </group>

      <FrameHotspot
        name="photo"
        size={[PHOTO.size + 0.14, PHOTO.height * 2, 0.16]}
        position-y={PHOTO.height}
      />
    </group>
  )
}
