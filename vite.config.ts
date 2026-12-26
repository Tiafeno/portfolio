import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { seo } from './seo.ts'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // PORT vient de la ligne de commande, ou à défaut d'un fichier .env.local.
  const { PORT } = loadEnv(mode, process.cwd(), 'PORT')

  return {
    plugins: [react(), seo()],
    // La scène 3D, et le CV en HTML pur servi à l'adresse /cv.
    build: { rolldownOptions: { input: ['index.html', 'cv.html'] } },
    // Un port demandé mais déjà pris donne une erreur, au lieu d'en changer sans prévenir.
    server: PORT ? { port: Number(PORT), strictPort: true } : {},
  }
})
