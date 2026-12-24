import {
  Bloom,
  EffectComposer,
  N8AO,
  Noise,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'

export function Effects() {
  return (
    <EffectComposer multisampling={4}>
      {/* Assombrit les creux et les points de contact : pieds, touches, papiers */}
      <N8AO
        halfRes
        quality="medium"
        aoRadius={0.4}
        distanceFalloff={0.6}
        intensity={2.6}
        color="#140a06"
      />
      <Bloom mipmapBlur intensity={0.45} luminanceThreshold={0.85} luminanceSmoothing={0.3} />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      <Vignette offset={0.25} darkness={0.5} />
      <Noise premultiply opacity={0.2} />
    </EffectComposer>
  )
}
