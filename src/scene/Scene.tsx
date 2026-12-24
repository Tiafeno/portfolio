import { BakeShadows } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useAutoAdvance } from '../store/useAutoAdvance.ts'
import { CameraRig } from './CameraRig.tsx'
import { CoffeeCup } from './CoffeeCup.tsx'
import { Computer } from './Computer.tsx'
import { DeskPapers } from './DeskPapers.tsx'
import { Effects } from './Effects.tsx'
import { Lamp } from './Lamp.tsx'
import { Lighting } from './Lighting.tsx'
import { Room } from './Room.tsx'

/**
 * Les objets et les lampes ne bougent pas : les ombres sont calculées une seule fois,
 * puis à nouveau quand la fenêtre change, car la lampe et le sticky note se déplacent.
 */
function StaticShadows() {
  const size = useThree((s) => s.size)
  return <BakeShadows key={`${size.width}x${size.height}`} />
}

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
      <StaticShadows />
      <Effects />
    </>
  )
}
