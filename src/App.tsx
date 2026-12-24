import { Canvas } from '@react-three/fiber'
import { FOV } from './scene/layout.ts'
import { Scene } from './scene/Scene.tsx'
import { useAutoAdvance } from './store/useAutoAdvance.ts'

export default function App() {
  useAutoAdvance()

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
