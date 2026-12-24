import { useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { PHP_LOGO, REACT_LOGO, RUST_LOGO } from '../lib/logos.ts'
import { makeCanvas, seeded } from '../lib/textures.ts'
import { faceZ, TILT } from './layout.ts'

const PIXELS = 256
const PAPER = '#f4f0e6'
/** Largeur du liseré blanc, sur un sticker de 24 unités de côté comme les logos. */
const BORDER = 1.3

type Sticker = {
  logo: string
  /** Contour du sticker, liseré compris, centré sur l'origine. */
  outline: (path: Path2D, inset: number) => void
  background: string
  ink: string
  /** Taille du logo par rapport au sticker. */
  logoScale: number
  x: number
  y: number
  size: number
  turn: number
  /** Direction du morceau arraché, en radians, et sa taille. */
  tear: { angle: number; size: number }
}

/** Sous l'écran, entre le logo du boîtier et la fente du lecteur. */
const STICKERS: Sticker[] = [
  {
    logo: RUST_LOGO,
    outline: (path, inset) => path.arc(0, 0, 11.8 - inset, 0, Math.PI * 2),
    background: '#d8653a',
    ink: '#1d1512',
    logoScale: 0.74,
    x: -0.5,
    y: -0.28,
    size: 0.19,
    turn: 0.16,
    tear: { angle: 0.7, size: 3.6 },
  },
  {
    logo: PHP_LOGO,
    outline: (path, inset) =>
      path.ellipse(0, 0, 11.8 - inset, 6.9 - inset, 0, 0, Math.PI * 2),
    // Les lettres sont évidées dans le logo : elles prennent la couleur du fond.
    background: PAPER,
    ink: '#6d72b0',
    logoScale: 0.88,
    x: -0.31,
    y: -0.42,
    size: 0.2,
    turn: -0.1,
    tear: { angle: 2.75, size: 2.8 },
  },
  {
    logo: REACT_LOGO,
    outline: (path, inset) => {
      const half = 11.8 - inset
      path.roundRect(-half, -half, half * 2, half * 2, 4.5 - inset)
    },
    background: '#20262e',
    ink: '#61dafb',
    logoScale: 0.74,
    x: -0.14,
    y: -0.27,
    size: 0.165,
    turn: -0.13,
    tear: { angle: -0.78, size: 4.6 },
  },
]

/** Tache aux bords irréguliers, comme du papier déchiré. */
function ragged(x: number, y: number, radius: number, random: () => number) {
  const path = new Path2D()
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2
    const r = radius * (0.7 + random() * 0.5)
    path.lineTo(x + Math.cos(angle) * r, y + Math.sin(angle) * r)
  }
  path.closePath()
  return path
}

/** Des années sur la machine : encre passée, papier jauni et rayé, bords encrassés et ébréchés. */
function age(
  ctx: CanvasRenderingContext2D,
  shape: Path2D,
  tear: Sticker['tear'],
  random: () => number,
) {
  const edge = (angle: number) => {
    let r = 17
    const inside = () =>
      ctx.isPointInPath(
        shape,
        ((12 + Math.cos(angle) * r) * PIXELS) / 24,
        ((12 + Math.sin(angle) * r) * PIXELS) / 24,
      )
    while (r > 0 && !inside()) r -= 0.1
    return [Math.cos(angle) * r, Math.sin(angle) * r] as const
  }

  // Tout ce qui suit ne se pose que sur le sticker.
  ctx.globalCompositeOperation = 'source-atop'
  ctx.fillStyle = 'rgb(196 170 118 / 0.34)'
  ctx.fillRect(-12, -12, 24, 24)
  for (let i = 0; i < 5; i++) {
    const [x, y, r] = [random() * 20 - 10, random() * 16 - 8, 3 + random() * 5]
    const stain = ctx.createRadialGradient(x, y, 0, x, y, r)
    stain.addColorStop(0, 'rgb(92 62 28 / 0.26)')
    stain.addColorStop(1, 'rgb(92 62 28 / 0)')
    ctx.fillStyle = stain
    ctx.fillRect(-12, -12, 24, 24)
  }
  // Rayures et frottements : l'encre est partie, le papier apparaît.
  ctx.lineCap = 'round'
  for (let i = 0; i < 16; i++) {
    const [x, y] = [random() * 22 - 11, random() * 20 - 10]
    const angle = -0.6 + random() * 0.7
    const length = 1.5 + random() * 6
    ctx.strokeStyle = `rgb(222 208 176 / ${0.3 + random() * 0.45})`
    ctx.lineWidth = 0.12 + random() * 0.32
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length)
    ctx.stroke()
  }
  ctx.strokeStyle = 'rgb(84 58 30 / 0.4)'
  ctx.lineWidth = 1.1
  ctx.stroke(shape)

  // Morceau arraché, bordé de papier à nu, puis petits éclats sur le pourtour.
  const [tearX, tearY] = edge(tear.angle)
  ctx.fillStyle = '#d9caa6'
  ctx.fill(ragged(tearX, tearY, tear.size * 1.3, random))
  ctx.globalCompositeOperation = 'destination-out'
  ctx.fillStyle = '#000'
  ctx.fill(ragged(tearX, tearY, tear.size, random))
  for (let i = 0; i < 13; i++) {
    const [x, y] = edge(random() * Math.PI * 2)
    ctx.fill(ragged(x, y, 0.35 + random() * 0.85, random))
  }

  // Vieille colle, restée là où le papier manque.
  ctx.globalCompositeOperation = 'destination-over'
  ctx.fillStyle = 'rgb(104 76 38 / 0.3)'
  ctx.fill(shape)
  ctx.globalCompositeOperation = 'source-over'
}

function createStickerTexture(
  { logo, outline, background, ink, logoScale, tear }: Sticker,
  index: number,
) {
  const { canvas, ctx } = makeCanvas(PIXELS, PIXELS)
  ctx.scale(PIXELS / 24, PIXELS / 24)
  ctx.translate(12, 12)
  for (const [inset, color] of [
    [0, PAPER],
    [BORDER, background],
  ] as const) {
    const path = new Path2D()
    outline(path, inset)
    ctx.fillStyle = color
    ctx.fill(path)
  }
  ctx.save()
  ctx.scale(logoScale, logoScale)
  ctx.translate(-12, -12)
  ctx.fillStyle = ink
  ctx.fill(new Path2D(logo))
  ctx.restore()

  const shape = new Path2D()
  outline(shape, 0)
  age(ctx, shape, tear, seeded(31 + index * 17))

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

/** Vieux stickers des langages et outils, collés à plat sur la façade de l'ordinateur. */
export function Stickers() {
  const textures = useMemo(() => STICKERS.map(createStickerTexture), [])

  return STICKERS.map(({ x, y, size, turn }, i) => (
    <mesh
      key={i}
      position={[x, y, faceZ(y) + 0.004]}
      rotation={[-TILT, 0, turn]}
      receiveShadow
    >
      <planeGeometry args={[size, size]} />
      <meshStandardMaterial map={textures[i]} transparent depthWrite={false} roughness={0.9} />
    </mesh>
  ))
}
