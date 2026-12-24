import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, type ShaderMaterial } from 'three'
import { prefersReducedMotion } from '../lib/media.ts'

const WIDTH = 0.6
const HEIGHT = 1.05

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

/** Deux volutes qui montent, ondulent de plus en plus et se dissipent. */
const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    return noise(p) * 0.55 + noise(p * 2.1 + 7.3) * 0.3 + noise(p * 4.3 + 3.1) * 0.15;
  }

  float wisp(float center, float seed) {
    float y = vUv.y;
    float sway = (noise(vec2(seed, y * 2.6 - uTime * 0.38)) - 0.5) * 0.95 * y;
    float width = mix(0.06, 0.2, y);
    float d = (vUv.x - center - sway) / width;
    return exp(-d * d);
  }

  void main() {
    float y = vUv.y;
    // Avec l'anticrénelage, vUv peut dépasser un peu 1 sur les bords. Sans cette borne,
    // pow() reçoit un négatif, renvoie NaN, et le bloom noircit alors toute l'image.
    float remaining = clamp(1.0 - y, 0.0, 1.0);
    float shape = wisp(0.4, 1.7) + wisp(0.6, 9.2) * 0.8;
    float detail = smoothstep(0.25, 0.75, fbm(vec2(vUv.x * 5.0, y * 4.0 - uTime * 0.5)));
    float fade = smoothstep(0.0, 0.25, y) * pow(remaining, 1.6);
    float sides = smoothstep(0.0, 0.15, vUv.x) * smoothstep(1.0, 0.85, vUv.x);
    float alpha = shape * mix(0.2, 1.0, detail) * fade * sides * uOpacity;
    gl_FragColor = vec4(uColor, clamp(alpha, 0.0, 1.0));
  }
`

/** Vapeur : l'origine est à la surface du café. Immobile si les animations sont réduites. */
export function Steam() {
  const material = useRef<ShaderMaterial>(null!)
  const uniforms = useMemo(
    () => ({
      uTime: { value: 12 },
      uColor: { value: new Color('#fff3e4') },
      uOpacity: { value: 0.3 },
    }),
    [],
  )

  useFrame((_, delta) => {
    if (!prefersReducedMotion()) material.current.uniforms.uTime.value += Math.min(delta, 0.1)
  })

  return (
    <mesh position-y={HEIGHT / 2} renderOrder={2}>
      <planeGeometry args={[WIDTH, HEIGHT]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
      />
    </mesh>
  )
}
