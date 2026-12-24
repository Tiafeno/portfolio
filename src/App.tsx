import { Canvas } from '@react-three/fiber'
import { Scene } from './scene/Scene'

export default function App() {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ position: [0, 0.35, 5], fov: 35, near: 0.1, far: 30 }}
    >
      <Scene />
    </Canvas>
  )
}
