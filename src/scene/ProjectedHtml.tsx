import { useEffect, useRef, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { useFrame, useThree } from '@react-three/fiber'
import { Matrix4, type Group } from 'three'

type Props = {
  /** Taille de l'élément HTML, en pixels. */
  size: { width: number; height: number }
  /** Largeur qu'il occupe dans la scène. */
  sceneWidth: number
  children: ReactNode
}

const pixels = new Matrix4()
const local = new Matrix4()
const matrix = new Matrix4()

/**
 * Vrai HTML posé à plat dans la scène, centré sur son groupe.
 *
 * Remplace `Html` de drei, qui emboîte plusieurs éléments en perspective CSS : Safari, et tous
 * les navigateurs de l'iPhone, l'affichent décalé. Ici, une seule matrice va des pixels de
 * l'élément à ceux de la fenêtre.
 */
export function ProjectedHtml({ size, sceneWidth, children }: Props) {
  const group = useRef<Group>(null!)
  const target = useThree((s) => (s.events.connected as HTMLElement | undefined) ?? s.gl.domElement.parentElement!)
  const element = useRef<HTMLDivElement>(null)
  const root = useRef<Root>(null)

  useEffect(() => {
    const div = document.createElement('div')
    // Au-dessus du canvas ; masqué jusqu'à la première image.
    div.style.cssText =
      'position:absolute;top:0;left:0;z-index:9;transform-origin:0 0;visibility:hidden'
    const current = createRoot(div)
    element.current = div
    root.current = current
    target.appendChild(div)
    return () => {
      div.remove()
      element.current = null
      root.current = null
      // Pas pendant un rendu de React en cours.
      queueMicrotask(() => current.unmount())
    }
  }, [target])

  useEffect(() => {
    root.current?.render(children)
  })

  useFrame(({ camera, size: view }) => {
    const style = element.current?.style
    if (!style) return
    camera.updateMatrixWorld()
    group.current.updateWorldMatrix(true, false)
    const scale = sceneWidth / size.width
    // Pixels de l'élément, depuis son coin en haut à gauche → scène.
    local.set(
      scale, 0, 0, -sceneWidth / 2,
      0, -scale, 0, (size.height * scale) / 2,
      0, 0, scale, 0,
      0, 0, 0, 1,
    )
    // Image de la caméra → pixels de la fenêtre, à plat.
    pixels.set(
      view.width / 2, 0, 0, view.width / 2,
      0, -view.height / 2, 0, view.height / 2,
      0, 0, 0, 0,
      0, 0, 0, 1,
    )
    matrix
      .copy(pixels)
      .multiply(camera.projectionMatrix)
      .multiply(camera.matrixWorldInverse)
      .multiply(group.current.matrixWorld)
      .multiply(local)

    const depth = matrix.elements[15]
    // De près, un cadre peut faire passer la caméra devant l'écran.
    style.visibility = depth > 0 ? 'visible' : 'hidden'
    if (depth <= 0) return
    matrix.multiplyScalar(1 / depth)
    // Une matrice CSS doit rester inversible pour que les clics tombent juste.
    matrix.elements[10] = 1
    style.transform = `matrix3d(${matrix.elements.map((n) => n.toFixed(9)).join()})`
  })

  return <group ref={group} />
}
