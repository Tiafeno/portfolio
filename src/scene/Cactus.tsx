import { useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import {
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  DoubleSide,
  Float32BufferAttribute,
  LatheGeometry,
  Quaternion,
  SphereGeometry,
  SplineCurve,
  Vector2,
  Vector3,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { cactusX, TABLE_Y } from './layout.ts'

const POT_HEIGHT = 0.22
const POT_PROFILE: [number, number][] = [
  [0.01, 0],
  [0.12, 0],
  [0.135, 0.015],
  [0.16, 0.12],
  [0.172, POT_HEIGHT - 0.01],
  [0.164, POT_HEIGHT],
  [0.152, POT_HEIGHT - 0.012],
  [0.145, POT_HEIGHT - 0.04],
]

type Limb = { path: [number, number][]; radius: number; ribs: number }

/** Tronc et deux bras, tracés dans le plan face au visiteur. */
const LIMBS: Limb[] = [
  { path: [[0, 0], [0, 0.2], [0, 0.46]], radius: 0.085, ribs: 11 },
  { path: [[0.05, 0.17], [0.13, 0.18], [0.165, 0.23], [0.168, 0.36]], radius: 0.042, ribs: 8 },
  { path: [[-0.05, 0.12], [-0.12, 0.125], [-0.15, 0.17], [-0.152, 0.26]], radius: 0.038, ribs: 8 },
]

const GROOVE = new Color('#2f5a3c')
const CREST = new Color('#7fa566')
const STEPS = 28
/** Points par côte : assez pour un creux arrondi. */
const SIDES_PER_RIB = 6

/** Branche côtelée au bout arrondi, et ses épines plantées sur les crêtes. */
function createLimb({ path, radius, ribs }: Limb) {
  const curve = new CatmullRomCurve3(path.map(([x, y]) => new Vector3(x, y, 0)))
  const length = curve.getLength()
  const sides = ribs * SIDES_PER_RIB
  const positions: number[] = []
  const colors: number[] = []
  const indices: number[] = []
  const spines: BufferGeometry[] = []
  const color = new Color()

  for (let step = 0; step <= STEPS; step++) {
    const t = step / STEPS
    const center = curve.getPointAt(t)
    const tangent = curve.getTangentAt(t)
    const side = new Vector3(tangent.y, -tangent.x, 0)
    // Demi-sphère au bout : le rayon se referme sur la dernière longueur de rayon.
    const cap = Math.max(0, 1 - ((1 - t) * length) / radius)
    const girth = radius * Math.sqrt(Math.max(0, 1 - cap * cap))

    for (let i = 0; i <= sides; i++) {
      const angle = (i / sides) * Math.PI * 2
      const crest = 0.5 + 0.5 * Math.cos(angle * ribs)
      const outwards = side.clone().multiplyScalar(Math.cos(angle))
      outwards.z = Math.sin(angle)
      const point = center.clone().addScaledVector(outwards, girth * (0.84 + 0.16 * crest))
      positions.push(...point.toArray())
      colors.push(...color.lerpColors(GROOVE, CREST, crest).toArray())

      if (step < STEPS && i < sides) {
        const [a, b] = [step * (sides + 1) + i, (step + 1) * (sides + 1) + i]
        indices.push(a, b, a + 1, b, b + 1, a + 1)
      }
      if (i < sides && i % SIDES_PER_RIB === 0 && step % 3 === 1 && girth > radius * 0.3)
        spines.push(createSpine(point, outwards))
    }
  }

  const body = new BufferGeometry()
  body.setAttribute('position', new Float32BufferAttribute(positions, 3))
  body.setAttribute('color', new Float32BufferAttribute(colors, 3))
  body.setIndex(indices)
  body.computeVertexNormals()
  return { body, spines }
}

const UP = new Vector3(0, 1, 0)

function createSpine(root: Vector3, outwards: Vector3) {
  const length = 0.026
  return new ConeGeometry(0.0022, length, 4)
    .translate(0, length / 2, 0)
    .applyQuaternion(new Quaternion().setFromUnitVectors(UP, outwards))
    .translate(root.x, root.y, root.z)
}

/** Fleur ouverte, en deux couronnes de pétales. */
function createFlower() {
  const petals = [0, 1].flatMap((ring) =>
    Array.from({ length: 7 }, (_, i) =>
      new SphereGeometry(0.02, 8, 6)
        .scale(0.55, 1.5, 0.25)
        .translate(0, 0.024, 0)
        .rotateX(ring ? 0.45 : 0.95)
        .rotateY(((i + ring * 0.5) / 7) * Math.PI * 2),
    ),
  )
  return mergeGeometries(petals)
}

/** Petit cactus en fleur dans son pot, au fond à droite : la seule touche vivante de la pièce. */
export function Cactus() {
  const x = useThree((s) => cactusX(s.size.width / s.size.height))
  const { body, spines, flower } = useMemo(() => {
    const limbs = LIMBS.map(createLimb)
    return {
      body: mergeGeometries(limbs.map((limb) => limb.body)),
      spines: mergeGeometries(limbs.flatMap((limb) => limb.spines)),
      flower: createFlower(),
    }
  }, [])
  const pot = useMemo(
    () =>
      new LatheGeometry(
        new SplineCurve(POT_PROFILE.map(([r, y]) => new Vector2(r, y))).getPoints(48),
        48,
      ),
    [],
  )

  return (
    <group position={[x, TABLE_Y, -0.62]}>
      <mesh geometry={pot} castShadow receiveShadow>
        <meshStandardMaterial color="#b9623a" roughness={0.75} side={DoubleSide} />
      </mesh>
      <mesh position-y={POT_HEIGHT - 0.03} rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[0.15, 32]} />
        <meshStandardMaterial color="#8a7355" roughness={1} />
      </mesh>
      <group position-y={POT_HEIGHT - 0.035} rotation-y={0.2}>
        <mesh geometry={body} castShadow receiveShadow>
          <meshStandardMaterial vertexColors roughness={0.7} side={DoubleSide} />
        </mesh>
        <mesh geometry={spines}>
          <meshStandardMaterial color="#efe3c2" roughness={0.8} />
        </mesh>
        <mesh geometry={flower} position={[0.012, 0.455, 0.01]} rotation-x={0.25} castShadow>
          <meshStandardMaterial color="#d9577a" roughness={0.7} />
        </mesh>
      </group>
    </group>
  )
}
