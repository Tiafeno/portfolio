import { useEffect, useRef } from 'react'
import { makeCanvas, seeded } from '../lib/textures.ts'
import { useGaze } from '../store/gaze.ts'
import { useSession } from '../store/session.ts'
import './grain.css'

const TILE = 256
/** Force du grain, de 0 (aucun) à 1. */
const STRENGTH = 0.07

/** Grains clairs et sombres, d'autant plus rares qu'ils sont marqués, comme sur une pellicule. */
function createGrainTile() {
  const { canvas, ctx } = makeCanvas(TILE, TILE)
  const random = seeded(23)
  const image = ctx.createImageData(TILE, TILE)
  for (let i = 0; i < image.data.length; i += 4) {
    const grain = (random() + random() + random()) / 1.5 - 1
    image.data.fill(grain > 0 ? 255 : 0, i, i + 3)
    image.data[i + 3] = Math.abs(grain) * 255 * STRENGTH * 2
  }
  ctx.putImageData(image, 0, 0)
  return canvas.toDataURL()
}

/**
 * Grain de pellicule sur toute l'image, devant les cadres et devant le CV seulement. En HTML plutôt qu'en postprocessing : il couvre aussi
 * l'interface de l'écran, et reste aussi fin quand la définition de la 3D baisse.
 */
export function FilmGrain() {
  const reading = useSession((s) => s.phase === 'desktop')
  const closeUp = useGaze((s) => s.zoomed !== null)
  const layer = useRef<HTMLDivElement>(null)
  useEffect(() => {
    layer.current!.style.backgroundImage = `url(${createGrainTile()})`
  }, [])
  return <div ref={layer} className={`grain ${reading ? 'grain--reading' : closeUp ? 'grain--frame' : ''}`} aria-hidden="true" />
}
