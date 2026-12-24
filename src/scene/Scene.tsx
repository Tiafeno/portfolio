import { CameraRig } from './CameraRig.tsx'
import { Computer } from './Computer.tsx'
import { Effects } from './Effects.tsx'
import { Lamp } from './Lamp.tsx'
import { Lighting } from './Lighting.tsx'
import { Room } from './Room.tsx'

export function Scene() {
  return (
    <>
      <CameraRig />
      <Lighting />
      <Room />
      <Lamp />
      <Computer />
      <Effects />
    </>
  )
}
