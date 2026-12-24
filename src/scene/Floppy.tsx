import { Suspense, useMemo, useRef, useState } from 'react'
import { RoundedBox, Text, useCursor } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import handwriting from '@fontsource/caveat/files/caveat-latin-700-normal.woff?url'
import { easing } from 'maath'
import { Euler, ExtrudeGeometry, MathUtils, Quaternion, Shape, Vector3, type Group } from 'three'
import { prefersReducedMotion } from '../lib/media.ts'
import { insertFloppy, markInserted, useFloppy } from '../store/floppy.ts'
import { DRIVE, isNarrow, KEYBOARD_FRONT, TABLE_Y } from './layout.ts'

const WIDTH = 0.42
const LENGTH = 0.44
const THICKNESS = 0.018
/** Durée du trajet jusqu'au fond du lecteur, en secondes, et part passée hors du lecteur. */
const TRAVEL_TIME = 1.7
const APPROACH = 0.68

/** Boîte de rangement contre laquelle la disquette s'appuie. */
const BOX = { width: 0.5, height: 0.2, depth: 0.2 }

/** Volet vers le lecteur, étiquette sur le dessus. */
const INSIDE = new Quaternion().setFromEuler(new Euler(-Math.PI / 2, 0, Math.PI))
const FACING = new Vector3(DRIVE.x, DRIVE.y, DRIVE.z + LENGTH / 2 + 0.16)
const HOME = new Vector3(DRIVE.x, DRIVE.y, DRIVE.z - LENGTH / 2 - 0.02)

/** Coque de 3,5 pouces : coins arrondis, et un coin coupé qui indique le sens. */
function createShell() {
  const [x, y, r, cut] = [WIDTH / 2, LENGTH / 2, 0.012, 0.035]
  const shape = new Shape()
  shape.moveTo(-x + r, -y)
  shape.lineTo(x - cut, -y)
  shape.lineTo(x, -y + cut)
  shape.lineTo(x, y - r)
  shape.quadraticCurveTo(x, y, x - r, y)
  shape.lineTo(-x + r, y)
  shape.quadraticCurveTo(-x, y, -x, y - r)
  shape.lineTo(-x, -y + r)
  shape.quadraticCurveTo(-x, -y, -x + r, -y)
  const bevel = 0.003
  const geometry = new ExtrudeGeometry(shape, {
    depth: THICKNESS - bevel * 2,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
  })
  return geometry.translate(0, 0, -THICKNESS / 2 + bevel)
}

/**
 * Place au repos : appuyée contre sa boîte, à droite de l'ordinateur. Sur une fenêtre étroite,
 * ce côté est hors champ : elle s'appuie sur le bord avant du clavier.
 */
function restingPlace(narrow: boolean) {
  const slope = MathUtils.degToRad(narrow ? 22 : 64)
  const support = narrow ? KEYBOARD_FRONT : { z: 0.24, height: BOX.height }
  const foot = support.z + support.height / Math.tan(slope) + THICKNESS
  const position = new Vector3(
    narrow ? 0.02 : 1.31,
    TABLE_Y + (LENGTH / 2) * Math.sin(slope) + THICKNESS / 2,
    foot - (LENGTH / 2) * Math.cos(slope),
  )
  const rotation = new Quaternion().setFromEuler(new Euler(slope - Math.PI / 2, 0, 0))
  return { position, rotation }
}

function Disk() {
  const shell = useMemo(() => createShell(), [])
  const front = THICKNESS / 2
  return (
    <>
      <mesh geometry={shell} castShadow receiveShadow>
        <meshStandardMaterial color="#1f6f7c" roughness={0.5} />
      </mesh>
      {/* Volet métallique et sa fenêtre */}
      <mesh position={[0, -LENGTH / 2 + 0.066, 0]}>
        <boxGeometry args={[0.21, 0.13, THICKNESS + 0.004]} />
        <meshStandardMaterial color="#c9c9c4" metalness={0.75} roughness={0.35} />
      </mesh>
      <mesh position={[0.045, -LENGTH / 2 + 0.07, front + 0.0025]}>
        <planeGeometry args={[0.045, 0.09]} />
        <meshStandardMaterial color="#20282a" roughness={0.8} />
      </mesh>
      {/* Étiquette */}
      <mesh position={[0, 0.07, front + 0.001]} receiveShadow>
        <planeGeometry args={[0.35, 0.25]} />
        <meshStandardMaterial color="#efe6cf" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.17, front + 0.002]}>
        <planeGeometry args={[0.35, 0.05]} />
        <meshStandardMaterial color="#b4481f" roughness={0.95} />
      </mesh>
      <mesh position={[0, -0.005, front + 0.002]}>
        <planeGeometry args={[0.29, 0.003]} />
        <meshStandardMaterial color="#a89f8a" roughness={1} />
      </mesh>
      <Suspense fallback={null}>
        <Text
          font={handwriting}
          fontSize={0.125}
          color="#26324f"
          anchorX="center"
          anchorY="middle"
          position={[0, 0.07, front + 0.004]}
          rotation-z={0.04}
        >
          Projets
        </Text>
      </Suspense>
    </>
  )
}

/** Boîte ouverte, d'où dépassent quelques disquettes. */
function DiskBox() {
  return (
    <group position={[1.31, TABLE_Y, 0.24 - BOX.depth / 2]}>
      <RoundedBox
        args={[BOX.width, BOX.height, BOX.depth]}
        radius={0.012}
        position-y={BOX.height / 2}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#b9ab8c" roughness={0.6} />
      </RoundedBox>
      {['#3b3f46', '#b4481f', '#d8b45a', '#3b3f46'].map((color, i) => (
        <mesh key={i} position={[0, BOX.height, 0.045 - i * 0.036]} rotation-x={-0.08} castShadow>
          <boxGeometry args={[WIDTH, 0.09 + (i % 2) * 0.014, THICKNESS]} />
          <meshStandardMaterial color={color} roughness={0.55} />
        </mesh>
      ))}
    </group>
  )
}

/** Disquette « Projets » : un clic la glisse dans le lecteur du Macintosh. */
export function Floppy() {
  const narrow = useThree((s) => isNarrow(s.size.width / s.size.height))
  const rest = useMemo(() => restingPlace(narrow), [narrow])
  const wanted = useFloppy((s) => s.wanted)
  const [hovered, setHovered] = useState(false)
  useCursor(hovered && !wanted)

  const disk = useRef<Group>(null!)
  // Au retour de la version simple, une disquette déjà lue reste dans le lecteur.
  const motion = useRef({ progress: useFloppy.getState().inserted ? 1 : 0, lift: 0 })

  useFrame(({ gl }, delta) => {
    const { current } = motion
    const floppy = useFloppy.getState()
    const goal = floppy.wanted ? 1 : 0
    const dt = Math.min(delta, 0.1)
    if (current.progress !== goal) {
      const step = prefersReducedMotion() ? 1 : dt / TRAVEL_TIME
      current.progress = MathUtils.clamp(current.progress + (goal ? step : -step), 0, 1)
      // Les ombres sont figées : on les recalcule tant que la disquette bouge.
      gl.shadowMap.needsUpdate = true
    }
    if (current.progress === 1 && floppy.wanted && !floppy.inserted) markInserted()
    easing.damp(current, 'lift', hovered && !floppy.wanted ? 0.025 : 0, 0.1, dt)

    // D'abord un arc jusque devant la fente, puis tout droit jusqu'au fond.
    const air = MathUtils.smootherstep(current.progress, 0, APPROACH)
    const slide = MathUtils.smoothstep(current.progress, APPROACH, 1)
    disk.current.position.lerpVectors(rest.position, FACING, air).lerp(HOME, slide)
    disk.current.position.y += Math.sin(air * Math.PI) * 0.22 + current.lift
    disk.current.quaternion.slerpQuaternions(rest.rotation, INSIDE, air)
    disk.current.visible = current.progress < 1
  })

  return (
    <>
      <group
        ref={disk}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        onClick={(event) => {
          event.stopPropagation()
          insertFloppy()
        }}
      >
        <Disk />
      </group>
      {!narrow && <DiskBox />}
    </>
  )
}
