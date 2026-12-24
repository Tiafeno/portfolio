import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

/** Générateur pseudo-aléatoire à graine : le décor est identique à chaque visite. */
export function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

export function makeCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return { canvas, ctx: canvas.getContext('2d')! }
}

/** Plateau en noyer : veines horizontales légèrement ondulées. */
export function createWoodTexture() {
  const { canvas, ctx } = makeCanvas(2048, 1024)
  const random = seeded(7)
  ctx.fillStyle = '#87512d'
  ctx.fillRect(0, 0, 2048, 1024)

  for (let i = 0; i < 520; i++) {
    const y = random() * 1024
    const wave = 2 + random() * 7
    const phase = random() * Math.PI * 2
    ctx.strokeStyle = random() > 0.35 ? '#4d2914' : '#b0743f'
    ctx.globalAlpha = 0.06 + random() * 0.2
    ctx.lineWidth = 0.6 + random() * 3
    ctx.beginPath()
    for (let x = 0; x <= 2048; x += 32) {
      ctx.lineTo(x, y + Math.sin((x / 2048) * Math.PI * 2 + phase) * wave)
    }
    ctx.stroke()
  }

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(2, 2)
  texture.anisotropy = 8
  return texture
}

/**
 * Brique et joint, en unités de scène. Plus petite que nature à côté du Macintosh : à l'échelle
 * réelle, elle écrase le certificat.
 * Le motif se répète tous les `columns` × `rows`.
 */
const BRICK = { width: 0.8, height: 0.26, joint: 0.034, columns: 6, rows: 18 }
const WALL_PIXELS = 2048

/** Peinture vert olive, grisée car l'éclairage renforce la couleur : teinte, saturation et clarté des briques, et couleur des joints. */
const PAINT = { hue: 140, saturation: 9, lightness: 56, joint: '#77857b' }

/** Contour de brique aux bords un peu irréguliers, réduit de `inset`. */
function brickPath(x: number, y: number, w: number, h: number, inset: number, wobble: number[]) {
  const path = new Path2D()
  const steps = wobble.length / 4
  const [left, top, width, height] = [x + inset, y + inset, w - inset * 2, h - inset * 2]
  const corner = 9
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1)
      const d = wobble[side * steps + i]
      const along = (length: number) => corner + t * (length - corner * 2)
      if (side === 0) path.lineTo(left + along(width), top + d)
      else if (side === 1) path.lineTo(left + width - d, top + along(height))
      else if (side === 2) path.lineTo(left + width - along(width), top + height - d)
      else path.lineTo(left + d, top + height - along(height))
    }
  }
  path.closePath()
  return path
}

/** Mur de briques peintes : couleur et relief, pour un plan de `width` × `height` unités. */
export function createBrickTextures(width: number, height: number) {
  const color = makeCanvas(WALL_PIXELS, WALL_PIXELS)
  const relief = makeCanvas(WALL_PIXELS, WALL_PIXELS)
  const random = seeded(23)
  const w = WALL_PIXELS / BRICK.columns
  const h = WALL_PIXELS / BRICK.rows
  const joint = (BRICK.joint / BRICK.width) * w

  color.ctx.fillStyle = PAINT.joint
  color.ctx.fillRect(0, 0, WALL_PIXELS, WALL_PIXELS)
  relief.ctx.fillStyle = '#5c5c5c'
  relief.ctx.fillRect(0, 0, WALL_PIXELS, WALL_PIXELS)

  for (let row = 0; row < BRICK.rows; row++) {
    for (let column = 0; column < BRICK.columns; column++) {
      const wobble = Array.from({ length: 48 }, () => random() * 2.6)
      const light = PAINT.lightness + (random() - 0.5) * 3.2
      const hue = PAINT.hue + (random() - 0.5) * 2.5
      const level = 165 + random() * 45
      const pits = Array.from({ length: 7 }, () => [random(), random(), 1.5 + random() ** 3 * 8])
      const y = row * h + joint / 2

      // Un rang sur deux est décalé : la brique qui dépasse à droite reprend à gauche.
      const start = column * w + (row % 2 ? w / 2 : 0) + joint / 2
      for (const x of start + w > WALL_PIXELS ? [start, start - WALL_PIXELS] : [start]) {
        color.ctx.fillStyle = `hsl(${hue} ${PAINT.saturation}% ${light}%)`
        color.ctx.fill(brickPath(x, y, w - joint, h - joint, 0, wobble))
        // Bord arrondi par les couches de peinture.
        for (let i = 0; i <= 6; i++) {
          const value = 92 + (level - 92) * Math.sin(((i + 1) / 7) * (Math.PI / 2))
          relief.ctx.fillStyle = `rgb(${value} ${value} ${value})`
          relief.ctx.fill(brickPath(x, y, w - joint, h - joint, i * 1.4, wobble))
        }
        for (const [px, py, r] of pits) {
          const [cx, cy] = [x + 14 + px * (w - joint - 28), y + 14 + py * (h - joint - 28)]
          for (const [{ ctx }, alpha] of [[relief, 0.5], [color, 0.16]] as const) {
            const pit = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
            pit.addColorStop(0, `rgb(0 0 0 / ${alpha})`)
            pit.addColorStop(1, 'rgb(0 0 0 / 0)')
            ctx.fillStyle = pit
            ctx.fillRect(cx - r, cy - r, r * 2, r * 2)
          }
        }
      }
    }
  }

  // Grain de la peinture mate, sur les briques comme sur les joints.
  const grain = makeCanvas(256, 256)
  const image = grain.ctx.createImageData(256, 256)
  for (let i = 0; i < image.data.length; i += 4) {
    const value = random() * 255
    image.data.set([value, value, value, 24], i)
  }
  grain.ctx.putImageData(image, 0, 0)
  relief.ctx.fillStyle = relief.ctx.createPattern(grain.canvas, 'repeat')!
  relief.ctx.fillRect(0, 0, WALL_PIXELS, WALL_PIXELS)

  const [map, bumpMap] = [color, relief].map(({ canvas }) => {
    const texture = new CanvasTexture(canvas)
    texture.wrapS = texture.wrapT = RepeatWrapping
    texture.repeat.set(
      width / (BRICK.columns * BRICK.width),
      height / (BRICK.rows * BRICK.height),
    )
    texture.anisotropy = 8
    return texture
  })
  map.colorSpace = SRGBColorSpace
  return { map, bumpMap }
}

/** Lueur du tube cathodique : plus claire au centre que dans les coins. */
export function createCrtTexture() {
  const { canvas, ctx } = makeCanvas(256, 192)
  const gradient = ctx.createRadialGradient(128, 96, 10, 128, 96, 170)
  gradient.addColorStop(0, '#ffffff')
  gradient.addColorStop(0.6, '#c4c4c4')
  gradient.addColorStop(1, '#5a5a5a')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 256, 192)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

/** Abat-jour rétroéclairé : dégradé vertical et trame de tissu à peine visible. */
export function createShadeGlowTexture() {
  const { canvas, ctx } = makeCanvas(512, 256)
  const random = seeded(11)
  const gradient = ctx.createLinearGradient(0, 0, 0, 256)
  gradient.addColorStop(0, '#8a8a8a')
  gradient.addColorStop(0.5, '#ffffff')
  gradient.addColorStop(0.8, '#e2e2e2')
  gradient.addColorStop(1, '#a0a0a0')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 512, 256)
  for (let x = 0; x < 512; x += 2) {
    ctx.fillStyle = `rgb(0 0 0 / ${random() * 0.07})`
    ctx.fillRect(x, 0, 1, 256)
  }

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = RepeatWrapping
  texture.repeat.set(3, 1)
  return texture
}
