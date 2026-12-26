import { useThree } from '@react-three/fiber'
import { Color } from 'three'
import { CERTIFICATE_IMAGE } from '../data/files.ts'
import { assetUrl } from '../store/loading.ts'
import { FrameHotspot } from './FrameHotspot.tsx'
import { CERTIFICATE, frameView } from './layout.ts'
import { PictureLight } from './PictureLight.tsx'
import { PictureFrame } from './PictureFrame.tsx'

const TINT = new Color(0.8, 0.8, 0.8)
const CLOSE_UP_TINT = new Color(1.15, 1.2, 1.3)

/** Certificat HarvardX encadré, accroché au mur sous son applique. */
export function Certificate() {
  const aspect = useThree((s) => s.size.width / s.size.height)
  const { width, height, mat } = CERTIFICATE

  return (
    <group position={frameView('certificate', aspect).center}>
      <PictureFrame
        name="certificate"
        src={assetUrl(CERTIFICATE_IMAGE)}
        width={width}
        height={height}
        mat={mat}
        tint={TINT}
        roughness={1}
        closeUpTint={CLOSE_UP_TINT}
      />
      <PictureLight y={height / 2 + 0.11} aim={-height * 0.65} />
      <FrameHotspot name="certificate" size={[width + 0.08, height + 0.08, 0.1]} />
    </group>
  )
}
