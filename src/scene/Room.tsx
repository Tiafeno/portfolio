import { useMemo } from 'react'
import { Color, Float32BufferAttribute, MathUtils, PlaneGeometry } from 'three'
import { createBrickTextures, createWoodTexture } from '../lib/textures.ts'
import { TABLE_Y, WALL_Z } from './layout.ts'

const WALL = { width: 24, height: 14 }

/** Zone claire du mur, entre la lampe et l'ordinateur, puis pénombre au-delà. */
const POOL = { x: -1.3, y: 0.5, inner: 0.8, outer: 4.6 }
const SHADE = new Color('#4a5560')

/** Mur qui s'assombrit et se refroidit vers les bords, pour laisser la vedette à l'ordinateur. */
function createWall() {
  const geometry = new PlaneGeometry(WALL.width, WALL.height, 72, 42)
  const position = geometry.attributes.position
  const color = new Color()
  const colors: number[] = []
  for (let i = 0; i < position.count; i++) {
    const distance = Math.hypot(position.getX(i) - POOL.x, (position.getY(i) - POOL.y) * 1.25)
    color.set('#ffffff').lerp(SHADE, MathUtils.smoothstep(distance, POOL.inner, POOL.outer))
    colors.push(...color.toArray())
  }
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  return geometry
}

export function Room() {
  const wall = useMemo(() => createWall(), [])
  const wood = useMemo(() => createWoodTexture(), [])
  const bricks = useMemo(() => createBrickTextures(WALL.width, WALL.height), [])

  return (
    <>
      {/* Mur de briques peintes */}
      <mesh geometry={wall} position={[0, 0, WALL_Z]} receiveShadow>
        <meshStandardMaterial {...bricks} vertexColors bumpScale={8} roughness={0.9} />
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
