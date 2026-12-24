import { useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils, type BufferGeometry } from 'three'
import { prefersReducedMotion } from '../lib/media.ts'

/** Touches du modèle, de gauche à droite et du fond vers le visiteur, en `KeyboardEvent.code`. */
const ROWS = [
  'Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal Backspace',
  'Tab KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight Backslash',
  'CapsLock KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote Enter',
  'ShiftLeft KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash ShiftRight',
  'AltLeft MetaLeft Space NumpadEnter AltRight',
].map((row) => row.split(' '))

/** Cotes du clavier, dans les unités du modèle : dessus des touches, écart des rangs, course. */
const TOP = 4.04
const ROW_PITCH = 2.1
const TRAVEL = 0.5
/** Une frappe très brève reste visible ce temps-là, en secondes. */
const MIN_PRESS = 0.09
const SPEED = 28

type Key = { vertices: number[]; depth: number; held: boolean; until: number }

/** Regroupe les sommets du dessus de chaque touche, seuls à bouger quand on appuie. */
function findKeys(geometry: BufferGeometry) {
  const { position } = geometry.attributes
  const index = geometry.index!
  const rowOf = (i: number) => Math.round(position.getY(i) / ROW_PITCH) + 2
  const isTop = (i: number) => Math.abs(position.getZ(i) - TOP) < 0.01

  // Une face du dessus relie ses trois sommets : son centre désigne la touche.
  const rows: { min: number; max: number }[][] = ROWS.map(() => [])
  for (let i = 0; i < index.count; i += 3) {
    const corners = [index.getX(i), index.getX(i + 1), index.getX(i + 2)]
    if (!corners.every(isTop)) continue
    const row = rowOf(corners[0])
    const xs = corners.map((corner) => position.getX(corner))
    const span = { min: Math.min(...xs), max: Math.max(...xs) }
    const known = rows[row]?.find((key) => key.min < span.max && key.max > span.min)
    if (known) {
      known.min = Math.min(known.min, span.min)
      known.max = Math.max(known.max, span.max)
    } else rows[row]?.push(span)
  }

  const keys = new Map<string, Key>()
  rows.forEach((spans, row) => {
    // Le modèle tourne le dos au visiteur : sa gauche est du côté des x positifs.
    spans.sort((a, b) => b.min - a.min)
    spans.forEach(({ min, max }, column) => {
      const code = ROWS[row][column]
      const vertices: number[] = []
      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i)
        if (isTop(i) && rowOf(i) === row && x > min - 0.01 && x < max + 0.01) vertices.push(i)
      }
      if (code) keys.set(code, { vertices, depth: 0, held: false, until: 0 })
    })
  })
  return keys
}

/** Clavier du modèle, dont les touches bougent une à une. */
export function createKeyboard(geometry: BufferGeometry) {
  const keys = findKeys(geometry)
  let time = 0

  return {
    /** Sans `held`, la touche remonte d'elle-même. */
    press(code: string, held: boolean) {
      const key = keys.get(code)
      if (!key) return
      key.held = held
      key.until = time + MIN_PRESS
    },
    release(code: string) {
      const key = keys.get(code)
      if (key) key.held = false
    },
    releaseAll() {
      for (const key of keys.values()) key.held = false
    },
    animate(delta: number) {
      // Borné sous MIN_PRESS : même à très basse cadence, une frappe se voit sur une image.
      time += Math.min(delta, 0.05)
      const { position } = geometry.attributes
      for (const key of keys.values()) {
        const goal = key.held || time < key.until ? TRAVEL : 0
        if (key.depth === goal) continue
        key.depth = MathUtils.damp(key.depth, goal, SPEED, Math.min(delta, 0.1))
        if (Math.abs(key.depth - goal) < 0.005) key.depth = goal
        for (const i of key.vertices) position.setZ(i, TOP - key.depth)
        position.needsUpdate = true
      }
    },
  }
}

/** Code de la touche d'un caractère, pour les claviers virtuels qui ne le donnent pas. */
function codeOf(character: string) {
  if (/^[a-z]$/i.test(character)) return `Key${character.toUpperCase()}`
  if (/^\d$/.test(character)) return `Digit${character}`
  return character === ' ' ? 'Space' : ''
}

/** Les touches du Macintosh s'enfoncent quand le visiteur tape au clavier. */
export function useTyping(keyboard: ReturnType<typeof createKeyboard>) {
  useEffect(() => {
    if (prefersReducedMotion()) return
    let physical = false
    const onKeyDown = ({ code }: KeyboardEvent) => {
      physical = Boolean(code)
      keyboard.press(code, true)
    }
    const onKeyUp = ({ code }: KeyboardEvent) => keyboard.release(code)
    const onInput = (event: Event) => {
      const { data } = event as InputEvent
      if (!physical && data) keyboard.press(codeOf(data.slice(-1)), false)
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('input', onInput)
    // Un raccourci peut quitter la page touche enfoncée : son relâchement ne nous parvient pas.
    window.addEventListener('blur', keyboard.releaseAll)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('input', onInput)
      window.removeEventListener('blur', keyboard.releaseAll)
    }
  }, [keyboard])

  useFrame((_, delta) => keyboard.animate(delta))
}
