import { projects } from '../data/projects.ts'
import { insertFloppy, useFloppy } from '../store/floppy.ts'
import { PixelIcon } from './PixelIcon.tsx'

/** Le lecteur est vide : les projets sont sur la disquette. */
function DiskRequest() {
  const reading = useFloppy((s) => s.wanted)

  return (
    <div className="disk-request">
      <PixelIcon name="floppy" />
      <div role="status">
        <p className="disk-request-title">
          {reading ? 'Lecture de la disquette…' : 'Insérez la disquette « Projets »'}
        </p>
        <p>
          {reading
            ? 'Un instant, le dossier va s’ouvrir.'
            : 'Mes réalisations sont rangées dessus. Elle est posée sur la table.'}
        </p>
      </div>
      {/* Devant l'écran, la disquette est souvent hors champ : on peut l'insérer d'ici. */}
      <button type="button" className="os-button" disabled={reading} onClick={insertFloppy}>
        Insérer
      </button>
    </div>
  )
}

/** Dossier des réalisations, en icônes comme dans le Finder, lu sur la disquette. */
export function ProjectFinder({ onOpen }: { onOpen: (index: number) => void }) {
  const inserted = useFloppy((s) => s.inserted)
  if (!inserted) return <DiskRequest />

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
