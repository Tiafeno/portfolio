import { CanvasTexture, SRGBColorSpace } from 'three'
import { makeCanvas, seeded } from './textures.ts'

type Point = [number, number]
type Draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => void

const INK = '#26343a'
const TEAL = '#1d7f8c'
const RUST = '#c2562b'
const OCHRE = '#dda23a'

/** Trait à main levée : la ligne tremble un peu et repasse deux fois. */
function handLine(ctx: CanvasRenderingContext2D, points: Point[], random: () => number) {
  for (let pass = 0; pass < 2; pass++) {
    ctx.beginPath()
    points.forEach(([x, y], i) => {
      if (i === 0) return ctx.moveTo(x, y)
      const [px, py] = points[i - 1]
      const steps = Math.max(2, Math.round(Math.hypot(x - px, y - py) / 40))
      for (let s = 1; s <= steps; s++) {
        const t = s / steps
        ctx.lineTo(
          px + (x - px) * t + (random() - 0.5) * 5,
          py + (y - py) * t + (random() - 0.5) * 5,
        )
      }
    })
    ctx.stroke()
  }
}

/** Composition abstraite dans l'esprit des affiches des années 1950. */
export const drawComposition: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#efe6d2'
  ctx.fillRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'multiply'

  const blob = (color: string, x: number, y: number, rx: number, ry: number, turn: number) => {
    ctx.save()
    ctx.translate(x * w, y * h)
    ctx.rotate(turn)
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(-rx, 0)
    ctx.bezierCurveTo(-rx, -ry * 1.4, rx * 0.5, -ry * 1.1, rx, -ry * 0.1)
    ctx.bezierCurveTo(rx * 1.2, ry, -rx * 0.4, ry * 0.5, -rx * 0.5, ry)
    ctx.bezierCurveTo(-rx * 0.8, ry * 1.2, -rx, ry * 0.6, -rx, 0)
    ctx.fill()
    ctx.restore()
  }
  blob(OCHRE, 0.4, 0.27, 250, 190, -0.3)
  blob(TEAL, 0.62, 0.52, 260, 230, 0.7)
  blob(RUST, 0.34, 0.72, 210, 170, 2.6)

  ctx.globalCompositeOperation = 'source-over'
  ctx.strokeStyle = INK
  ctx.fillStyle = INK
  ctx.lineWidth = 7
  // Mobile : tiges fines et disques
  ctx.beginPath()
  ctx.moveTo(w * 0.14, h * 0.4)
  ctx.quadraticCurveTo(w * 0.5, h * 0.3, w * 0.88, h * 0.44)
  ctx.moveTo(w * 0.5, h * 0.08)
  ctx.lineTo(w * 0.5, h * 0.36)
  ctx.moveTo(w * 0.86, h * 0.44)
  ctx.lineTo(w * 0.8, h * 0.78)
  ctx.stroke()
  for (const [x, y, r] of [
    [0.14, 0.4, 26],
    [0.8, 0.8, 40],
    [0.5, 0.36, 16],
  ]) {
    ctx.beginPath()
    ctx.arc(x * w, y * h, r, 0, Math.PI * 2)
    ctx.fill()
  }
  // Étoile rayonnante
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2
    const length = i % 2 ? 42 : 78
    ctx.beginPath()
    ctx.moveTo(w * 0.78, h * 0.17)
    ctx.lineTo(w * 0.78 + Math.cos(angle) * length, h * 0.17 + Math.sin(angle) * length)
    ctx.stroke()
  }
}

/** Croquis à l'encre : la lampe et l'ordinateur, avec un rond de café. */
export const drawSketch: Draw = (ctx, w, h) => {
  const random = seeded(19)
  ctx.fillStyle = '#f6f1e6'
  ctx.fillRect(0, 0, w, h)

  // Rond de café
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = `rgb(122 72 32 / ${0.12 + random() * 0.16})`
    ctx.lineWidth = 5 + random() * 11
    ctx.beginPath()
    const start = random() * 6
    ctx.arc(w * 0.84, h * 0.74, 108 + random() * 7, start, start + 4 + random() * 2)
    ctx.stroke()
  }

  // Aplats d'aquarelle, volontairement décalés du trait
  ctx.fillStyle = 'rgb(221 162 58 / 0.55)'
  ctx.beginPath()
  ctx.ellipse(w * 0.23, h * 0.3, 128, 88, -0.1, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgb(29 127 140 / 0.45)'
  ctx.fillRect(w * 0.485, h * 0.24, 215, 165)

  ctx.strokeStyle = INK
  ctx.lineWidth = 6
  ctx.lineCap = 'round'
  const line = (...points: Point[]) =>
    handLine(
      ctx,
      points.map(([x, y]) => [x * w, y * h]),
      random,
    )
  // Lampe
  line([0.16, 0.16], [0.3, 0.16], [0.36, 0.44], [0.1, 0.44], [0.16, 0.16])
  line([0.23, 0.44], [0.23, 0.54])
  line([0.23, 0.54], [0.31, 0.68], [0.28, 0.82], [0.18, 0.82], [0.15, 0.68], [0.23, 0.54])
  // Ordinateur
  line([0.44, 0.13], [0.74, 0.13], [0.75, 0.8], [0.43, 0.8], [0.44, 0.13])
  line([0.48, 0.21], [0.7, 0.21], [0.7, 0.52], [0.48, 0.52], [0.48, 0.21])
  line([0.58, 0.65], [0.7, 0.65])
  // Table et hachures d'ombre
  line([0.04, 0.84], [0.96, 0.84])
  ctx.lineWidth = 4
  for (let i = 0; i < 9; i++) line([0.76 + i * 0.012, 0.3 + i * 0.05], [0.8 + i * 0.012, 0.24 + i * 0.05])
}

/** Feuille quadrillée : écriture illisible, schéma et gribouillis. */
export const drawNotes: Draw = (ctx, w, h) => {
  const random = seeded(5)
  ctx.fillStyle = '#f3f1e8'
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = 'rgb(29 127 140 / 0.28)'
  ctx.lineWidth = 2
  for (let p = 40; p < Math.max(w, h); p += 40) {
    ctx.beginPath()
    ctx.moveTo(p, 0)
    ctx.lineTo(p, h)
    ctx.moveTo(0, p)
    ctx.lineTo(w, p)
    ctx.stroke()
  }

  ctx.lineCap = 'round'
  ctx.strokeStyle = '#33446e'
  ctx.lineWidth = 6
  for (let row = 0; row < 5; row++) {
    const y = 110 + row * 70
    const end = w * (0.55 + random() * 0.33)
    ctx.beginPath()
    ctx.moveTo(70, y)
    for (let x = 70; x < end; x += 13) {
      if (random() < 0.14) ctx.moveTo((x += 18), y)
      ctx.lineTo(x, y + (random() - 0.5) * 34)
    }
    ctx.stroke()
  }

  // Petit schéma : trois cases reliées
  ctx.strokeStyle = RUST
  ctx.lineWidth = 8
  const box = (x: number, y: number) =>
    handLine(ctx, [[x, y], [x + 130, y], [x + 130, y + 90], [x, y + 90], [x, y]], random)
  box(80, h - 250)
  box(300, h - 170)
  box(520, h - 270)
  handLine(ctx, [[215, h - 200], [295, h - 130]], random)
  handLine(ctx, [[435, h - 130], [515, h - 215]], random)
}

export function createPaperTexture(draw: Draw, width: number, height: number) {
  const { canvas, ctx } = makeCanvas(width, height)
  draw(ctx, width, height)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  // La feuille est vue en biais : sans anisotropie, le dessin serait flou.
  texture.anisotropy = 16
  return texture
}
