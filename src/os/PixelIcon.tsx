import { iconPaths, type ProjectIcon } from '../lib/pixelIcons.ts'

export function PixelIcon({ name }: { name: ProjectIcon }) {
  const { ink, paper } = iconPaths(name)
  return (
    <svg className="pixel-icon" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      <path d={paper} fill="#fff" />
      <path d={ink} fill="#1c2a2e" />
    </svg>
  )
}
