import { create } from 'zustand'
import { leaveFrames, useGaze } from './gaze.ts'

type Floppy = {
  /** La disquette est dans le lecteur, ou en chemin pour y aller. */
  wanted: boolean
  /** Arrivée au fond du lecteur : l'ordinateur la lit. */
  inserted: boolean
}

/** Disquette « Projets » : glissée dans le lecteur, elle ouvre le dossier des projets. */
export const useFloppy = create<Floppy>()(() => ({ wanted: false, inserted: false }))

export function insertFloppy() {
  // Devant un cadre ou le sticky note, le premier clic ramène à la vue d'ensemble.
  if (useGaze.getState().zoomed) leaveFrames()
  else useFloppy.setState({ wanted: true })
}

export const markInserted = () => useFloppy.setState({ inserted: true })

/** La disquette ressort et reprend sa place sur la table. */
export const ejectFloppy = () => useFloppy.setState({ wanted: false, inserted: false })
