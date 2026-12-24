import { useMemo } from 'react'
import { createBrickTextures, createWoodTexture } from '../lib/textures.ts'
import { TABLE_Y, WALL_Z } from './layout.ts'

const WALL = { width: 24, height: 14 }

export function Room() {
  const wood = useMemo(() => createWoodTexture(), [])
  const bricks = useMemo(() => createBrickTextures(WALL.width, WALL.height), [])

  return (
    <>
      {/* Mur de briques peintes */}
      <mesh position={[0, 0, WALL_Z]} receiveShadow>
        <planeGeometry args={[WALL.width, WALL.height]} />
        <meshStandardMaterial {...bricks} bumpScale={14} roughness={0.9} />
      </mesh>

      {/* Table : le plateau passe sous la caméra, son bord n'est jamais visible */}
      <mesh position={[0, TABLE_Y - 0.05, WALL_Z + 7]} receiveShadow>
        <boxGeometry args={[24, 0.1, 14]} />
        <meshStandardMaterial
          map={wood}
          bumpMap={wood}
          bumpScale={0.8}
          roughness={0.42}
        />
      </mesh>
    </>
  )
}
