import { useMemo } from 'react'
import { createPlasterTexture, createWoodTexture } from '../lib/textures.ts'
import { TABLE_Y, WALL_Z } from './layout.ts'

export function Room() {
  const wood = useMemo(() => createWoodTexture(), [])
  const plaster = useMemo(() => createPlasterTexture(), [])

  return (
    <>
      {/* Mur bleu canard */}
      <mesh position={[0, 0, WALL_Z]} receiveShadow>
        <planeGeometry args={[24, 14]} />
        <meshStandardMaterial
          color="#1786a8"
          roughness={0.95}
          bumpMap={plaster}
          bumpScale={0.6}
        />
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
