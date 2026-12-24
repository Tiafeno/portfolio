import { PerformanceMonitor } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { leaveFrames } from '../store/gaze.ts'
import { lowerQuality, useQuality } from '../store/quality.ts'
import { useSession } from '../store/session.ts'
import { FilmGrain } from './FilmGrain.tsx'
import { FOV } from './layout.ts'
import { Scene } from './Scene.tsx'

/**
 * En dessous de 30 images/s, la scène s'allège. Pas plus haut : certains téléphones limitent
 * eux-mêmes l'affichage à 30 images/s pour économiser la batterie.
 */
const fpsBounds = (): [number, number] => [30, Infinity]

/** Point d'entrée de la 3D, chargé à la demande pour garder la version simple légère. */
export default function Experience() {
  const { level, dpr } = useQuality()
  // Le chargement et l'allumage saccadent même sur une bonne machine : on mesure ensuite.
  const isSettled = useSession((s) => s.phase !== 'off' && s.phase !== 'boot')

  return (
    <>
      <Canvas
        shadows="percentage"
        dpr={dpr}
        camera={{ position: [0, 0.35, 5], fov: FOV, near: 0.1, far: 40 }}
        data-quality={level}
        // Coordonnées de la fenêtre : celles des éléments HTML de l'écran fausseraient la visée.
        eventPrefix="client"
        onPointerMissed={leaveFrames}
        // Un clic dans la scène laisse le curseur dans le champ du mot de passe.
        onMouseDown={(event) => {
          if (event.target instanceof HTMLCanvasElement) event.preventDefault()
        }}
      >
        <Scene />
        {isSettled && (
          <PerformanceMonitor
            key={level}
            iterations={8}
            bounds={fpsBounds}
            onDecline={({ fps }) => lowerQuality(fps)}
          />
        )}
      </Canvas>
      <FilmGrain />
    </>
  )
}
