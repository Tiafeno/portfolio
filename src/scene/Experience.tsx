import { Canvas } from '@react-three/fiber'
import { FOV } from './layout.ts'
import { Scene } from './Scene.tsx'

/** Point d'entrée de la 3D, chargé à la demande pour garder la version simple légère. */
export default function Experience() {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ position: [0, 0.35, 5], fov: FOV, near: 0.1, far: 40 }}
    >
      <Scene />
    </Canvas>
  )
}
