import { projects } from '../data/projects.ts'
import { PixelIcon } from './PixelIcon.tsx'

/** Dossier des réalisations, en icônes comme dans le Finder. */
export function ProjectFinder({ onOpen }: { onOpen: (index: number) => void }) {
  return (
    <>
      <p className="finder-info">
        <span>{projects.length} éléments</span>
        <span>Cliquez pour ouvrir</span>
      </p>
      <ul className="finder">
        {projects.map(({ name, icon }, index) => (
          <li key={name}>
            <button type="button" aria-haspopup="dialog" onClick={() => onOpen(index)}>
              <PixelIcon name={icon} />
              <span>{name}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
