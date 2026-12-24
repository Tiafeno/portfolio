import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  type ShaderMaterial,
} from 'three'
import { prefersReducedMotion } from '../lib/media.ts'
import { seeded } from '../lib/textures.ts'
import { arrival } from '../store/arrival.ts'

const COUNT = 90
/** Volume où flotte la poussière, compté depuis l'ampoule : surtout du côté de l'ordinateur. */
const MIN = [-0.5, -1.35, -1.3]
const SIZE = [3, 2.7, 2.4]

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixels;
  uniform vec3 uMin;
  uniform vec3 uSize;
  attribute float seed;
  varying float vLight;

  void main() {
    // Dérive lente ; un grain qui sort du volume y rentre par l'autre côté.
    vec3 drift = vec3(0.012 + seed * 0.012, 0.008 + fract(seed * 7.0) * 0.014, 0.004) * uTime;
    vec3 cell = fract(position + drift / uSize);
    vec3 p = uMin + cell * uSize;
    p.x += sin(uTime * 0.23 + seed * 40.0) * 0.05;
    p.y += sin(uTime * 0.31 + seed * 90.0) * 0.04;

    // Fondu aux bords du volume, pour que ce passage ne se voie pas.
    vec3 edge = smoothstep(vec3(0.0), vec3(0.12), cell) * smoothstep(vec3(0.0), vec3(0.12), 1.0 - cell);
    float glint = 0.55 + 0.45 * sin(uTime * (0.4 + seed) + seed * 60.0);
    float lit = 1.0 / (1.0 + dot(p, p) * 0.7);
    vLight = edge.x * edge.y * edge.z * glint * lit;

    vec4 view = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = max((0.008 + seed * 0.012) * projectionMatrix[1][1] * 0.5 * uPixels / -view.z, 1.5);
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uStrength;
  varying float vLight;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float alpha = 1.0 - smoothstep(0.2, 1.0, d);
    gl_FragColor = vec4(uColor * alpha * vLight * uStrength, 1.0);
  }
`

/** Poussière en suspension dans la lumière de la lampe. L'origine est l'ampoule. */
export function Dust() {
  const material = useRef<ShaderMaterial>(null!)
  const pixels = useThree((s) => s.size.height * s.viewport.dpr)
  const grains = useMemo(() => {
    const random = seeded(31)
    const geometry = new BufferGeometry()
    const attribute = (size: number) =>
      new Float32BufferAttribute(Array.from({ length: COUNT * size }, random), size)
    geometry.setAttribute('position', attribute(3))
    geometry.setAttribute('seed', attribute(1))
    return geometry
  }, [])
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixels: { value: 720 },
      uMin: { value: MIN },
      uSize: { value: SIZE },
      uColor: { value: new Color('#ffd9a0') },
      uStrength: { value: 0 },
    }),
    [],
  )

  useFrame((_, delta) => {
    const { uTime, uPixels, uStrength } = material.current.uniforms
    if (!prefersReducedMotion()) uTime.value += Math.min(delta, 0.1)
    uPixels.value = pixels
    uStrength.value = 1.7 * arrival.lamp
  })

  return (
    // Les positions sont calculées par le shader : three ne peut pas savoir si on les voit.
    <points geometry={grains} frustumCulled={false} renderOrder={3}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        blending={AdditiveBlending}
        transparent
        depthWrite={false}
      />
    </points>
  )
}
