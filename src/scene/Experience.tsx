import { useState } from 'react'
import { PerformanceMonitor, type PerformanceMonitorApi } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { FOV } from './layout.ts'
import { Scene } from './Scene.tsx'

const MIN_DPR = 0.75
const MAX_DPR = Math.min(window.devicePixelRatio, 2)

/** Point d'entrée de la 3D, chargé à la demande pour garder la version simple légère. */
export default function Experience() {
  const [dpr, setDpr] = useState(MAX_DPR)

  const adjustDpr = ({ factor }: PerformanceMonitorApi) =>
    setDpr(MIN_DPR + (MAX_DPR - MIN_DPR) * factor)

  return (
    <Canvas
      shadows="percentage"
      dpr={dpr}
      camera={{ position: [0, 0.35, 5], fov: FOV, near: 0.1, far: 40 }}
    >
      {/* Baisse la définition de la 3D, en trois paliers au plus, si la machine peine.
          L'interface de l'écran, en HTML, reste nette. */}
      <PerformanceMonitor
        factor={1}
        step={0.34}
        flipflops={3}
        onIncline={adjustDpr}
        onDecline={adjustDpr}
      >
        <Scene />
      </PerformanceMonitor>
    </Canvas>
  )
}
