import { useAutoAdvance } from '../store/useAutoAdvance.ts'
import { CameraRig } from './CameraRig.tsx'
import { CoffeeCup } from './CoffeeCup.tsx'
import { Computer } from './Computer.tsx'
import { DeskPapers } from './DeskPapers.tsx'
import { Effects } from './Effects.tsx'
import { Lamp } from './Lamp.tsx'
import { Lighting } from './Lighting.tsx'
import { Room } from './Room.tsx'

export function Scene() {
  // Ici plutôt que dans l'application : l'allumage attend que le modèle soit chargé.
  useAutoAdvance()

  return (
    <>
      <CameraRig />
      <Lighting />
      <Room />
      <Lamp />
      <DeskPapers />
      <CoffeeCup />
      <Computer />
      <Effects />
    </>
  )
}
