import { useEffect } from 'react'
import { BakeShadows } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { advanceArrival } from '../store/arrival.ts'
import { setSceneReady } from '../store/loading.ts'
import { useQuality } from '../store/quality.ts'
import { useAutoAdvance } from '../store/useAutoAdvance.ts'
import { Cactus } from './Cactus.tsx'
import { CameraRig } from './CameraRig.tsx'
import { Certificate } from './Certificate.tsx'
import { CoffeeCup } from './CoffeeCup.tsx'
import { Computer } from './Computer.tsx'
import { DeskPapers } from './DeskPapers.tsx'
import { Effects } from './Effects.tsx'
import { Floppy } from './Floppy.tsx'
import { Lamp } from './Lamp.tsx'
import { Lighting } from './Lighting.tsx'
import { PhotoFrame } from './PhotoFrame.tsx'
import { Room } from './Room.tsx'

/**
 * Les objets et les lampes ne bougent pas : les ombres sont calculées une seule fois,
 * puis à nouveau quand la fenêtre change, car la lampe, les cadres et le sticky note se déplacent,
 * ou quand l'éclairage est simplifié.
 */
function StaticShadows() {
  const size = useThree((s) => s.size)
  const softLight = useQuality((s) => s.softLight)
  return <BakeShadows key={`${size.width}x${size.height}-${softLight}`} />
}

export function Scene() {
  // Ici plutôt que dans l'application : l'allumage attend que le modèle soit chargé.
  useAutoAdvance()
  useFrame((_, delta) => advanceArrival(delta))
  useEffect(() => {
    setSceneReady(true)
    return () => setSceneReady(false)
  }, [])

  return (
    <>
      <CameraRig />
      <Lighting />
      <Room />
      <Lamp />
      <DeskPapers />
      <PhotoFrame />
      <Certificate />
      <CoffeeCup />
      <Cactus />
      <Floppy />
      <Computer />
      <StaticShadows />
      <Effects />
    </>
  )
}
