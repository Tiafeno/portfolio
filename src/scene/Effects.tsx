import {
  Bloom,
  DepthOfField,
  EffectComposer,
  N8AO,
  Noise,
  SMAA,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing'
import { useFrame, useThree } from '@react-three/fiber'
import { easing } from 'maath'
import { ToneMappingMode, type DepthOfFieldEffect } from 'postprocessing'
import { useRef } from 'react'
import { isPhotoInFocus } from '../store/gaze.ts'
import { useQuality } from '../store/quality.ts'
import { photoCenter, SCREEN } from './layout.ts'

/** Mise au point sur l'écran, où que soit la caméra, sauf quand on regarde la photo. */
const FOCUS: [number, number, number] = [0, SCREEN.y, SCREEN.z]
/** Distance à l'écran, devant ou derrière, à partir de laquelle le flou est maximal. */
const FOCUS_RANGE = 1.6
/** Force du flou pour une image de 720 pixels de haut. */
const BLUR = 3

export function Effects() {
  const lens = useQuality((s) => s.lens)
  // Le flou se compte en pixels : il suit la définition pour garder le même aspect partout.
  const pixelHeight = useThree((s) => s.size.height * s.viewport.dpr)

  const dof = useRef<DepthOfFieldEffect>(null)
  useFrame(({ size }, delta) => {
    if (!dof.current?.target) return
    const goal = isPhotoInFocus() ? photoCenter(size.width / size.height) : FOCUS
    easing.damp3(dof.current.target, goal, 0.2, Math.min(delta, 0.1))
  })

  return (
    // Pas de MSAA : il mélange les couleurs au bord des objets nets, et le flou les étale en
    // liseré. Les contours sont lissés à la fin par SMAA.
    <EffectComposer multisampling={0}>
      {/* Assombrit les creux et les points de contact : pieds, touches, papiers */}
      {lens ? (
        <N8AO
          halfRes
          quality="medium"
          aoRadius={0.4}
          distanceFalloff={0.6}
          intensity={2.6}
          color="#140a06"
        />
      ) : (
        <></>
      )}
      {lens ? (
        <DepthOfField
          ref={dof}
          target={FOCUS}
          focusRange={FOCUS_RANGE}
          bokehScale={(BLUR * pixelHeight) / 720}
        />
      ) : (
        <></>
      )}
      <Bloom mipmapBlur intensity={0.45} luminanceThreshold={0.85} luminanceSmoothing={0.3} />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      <SMAA />
      <Vignette offset={0.25} darkness={0.5} />
      <Noise premultiply opacity={0.2} />
    </EffectComposer>
  )
}
