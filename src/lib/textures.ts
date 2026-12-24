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

/** Relief de peinture mate, utilisé en `bumpMap`. */
export function createPlasterTexture() {
  const { canvas, ctx } = makeCanvas(512, 512)
  const random = seeded(42)
  const image = ctx.createImageData(512, 512)
  for (let i = 0; i < image.data.length; i += 4) {
    const value = 110 + random() * 60
    image.data.set([value, value, value, 255], i)
  }
  ctx.putImageData(image, 0, 0)

  const texture = new CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(10, 6)
  return texture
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
