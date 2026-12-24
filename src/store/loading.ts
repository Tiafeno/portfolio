import { create } from 'zustand'

/** « Macintosh 128K » par Connor Wassall, CC BY 4.0 : voir public/models/CREDITS.md. */
export const MODEL = '/models/macintosh-128k.glb'
export const PHOTO_IMAGE = '/photo.jpg'
export const CERTIFICATE_IMAGE = '/certificat-harvardx.jpg'

const ATTEMPTS = 3
const RETRY_DELAY = 1500

/** Poids approximatifs en octets, pour situer la barre avant de connaître les vrais. */
const CODE_SIZE = 520_000
const FILES: Record<string, number> = {
  [MODEL]: 795_000,
  [PHOTO_IMAGE]: 23_000,
  [CERTIFICATE_IMAGE]: 72_000,
}
const TOTAL = CODE_SIZE + Object.values(FILES).reduce((sum, size) => sum + size, 0)

type Loading = {
  /** Part déjà reçue de chaque fichier, de 0 à 1. */
  received: Record<string, number>
  /** La scène est montée : l'écran de chargement peut s'effacer. */
  sceneReady: boolean
}

export const useLoading = create<Loading>()(() => ({ received: {}, sceneReady: false }))

export const setSceneReady = (sceneReady: boolean) => useLoading.setState({ sceneReady })

function setReceived(name: string, share: number) {
  useLoading.setState(({ received }) => ({ received: { ...received, [name]: share } }))
}

/** Avancement de l'ensemble, en pourcentage entier. */
export function percentLoaded({ received }: Loading) {
  let bytes = CODE_SIZE * (received.code ?? 0)
  for (const [path, size] of Object.entries(FILES)) bytes += size * (received[path] ?? 0)
  return Math.floor((bytes / TOTAL) * 100)
}

export function loadingStep({ received }: Loading) {
  if ((received[MODEL] ?? 0) < 1) return 'Livraison de l’ordinateur'
  if ((received[PHOTO_IMAGE] ?? 0) < 1 || (received[CERTIFICATE_IMAGE] ?? 0) < 1)
    return 'Accrochage des cadres'
  if (!received.code) return 'Branchement des câbles'
  return 'Allumage de la lampe'
}

/** Une connexion instable coupe souvent en route : on insiste avant de renoncer. */
async function withRetry<T>(task: () => Promise<T>) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await task()
    } catch (error) {
      if (attempt === ATTEMPTS) throw error
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY * attempt))
    }
  }
}

const objectUrls = new Map<string, string>()

/** Adresse locale d'un fichier déjà téléchargé, pour ne pas le demander deux fois. */
export const assetUrl = (path: string) => objectUrls.get(path) ?? path

async function download(path: string) {
  const response = await fetch(path)
  if (!response.ok || !response.body) throw new Error(`${path} : ${response.status}`)

  const chunks: Uint8Array<ArrayBuffer>[] = []
  const reader = response.body.getReader()
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
    size += value.length
    // Content-Length est inutilisable si le serveur compresse : on s'en tient au poids connu.
    setReceived(path, Math.min(size / FILES[path], 0.99))
  }
  const type = response.headers.get('Content-Type') ?? ''
  objectUrls.set(path, URL.createObjectURL(new Blob(chunks, { type })))
  setReceived(path, 1)
}

/** Télécharge le code de la scène et ses fichiers en même temps, plutôt qu'à la suite. */
export async function loadScene<T>(importCode: () => Promise<T>) {
  const [code] = await Promise.all([
    withRetry(importCode).then((module) => {
      setReceived('code', 1)
      return module
    }),
    ...Object.keys(FILES).map((path) => withRetry(() => download(path))),
  ])
  return code
}
