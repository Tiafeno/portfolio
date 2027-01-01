import type { KeyboardEvent } from 'react'
import { projects } from '../data/projects.ts'
import { Dialog } from './Dialog.tsx'
import { PixelIcon } from './PixelIcon.tsx'

type ProjectWindowProps = {
  index: number
  onSelect: (index: number) => void
  onClose: () => void
}

/** Fiche d'un projet. On passe de l'un à l'autre sans revenir au dossier, aussi aux flèches. */
export function ProjectWindow({ index, onSelect, onClose }: ProjectWindowProps) {
  const { name, icon, client, period, description, stack, repository, url } = projects[index]
  const move = (step: number) => onSelect((index + step + projects.length) % projects.length)

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowRight') move(1)
    else if (event.key === 'ArrowLeft') move(-1)
  }

  return (
    <Dialog title={name} className="project" onClose={onClose} onKeyDown={handleKeyDown}>
      {/* La clé remet le défilement en haut à chaque projet */}
      <div key={name} className="project-body cv-doc" aria-live="polite">
        <PixelIcon name={icon} />
        <div>
          <p className="cv-meta">
            {client} · {period}
          </p>
          <p>{description}</p>
          <ul className="tags">
            {stack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {repository && (
            <a href={repository} target="_blank" rel="noopener noreferrer">
              Voir le code sur GitHub
            </a>
          )}
          {url && (
            <a href={url} target="_blank" rel="noopener noreferrer">
              Voir le projet en ligne
            </a>
          )}
        </div>
      </div>
      <div className="project-nav">
        <button type="button" className="os-button" onClick={() => move(-1)}>
          <span aria-hidden="true">&lt; </span>Précédent
        </button>
        <span>
          {index + 1} / {projects.length}
        </span>
        <button type="button" className="os-button" onClick={() => move(1)}>
          Suivant<span aria-hidden="true"> &gt;</span>
        </button>
      </div>
    </Dialog>
  )
}
