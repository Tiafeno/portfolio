import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // PORT vient de la ligne de commande, ou à défaut d'un fichier .env.local.
  const { PORT } = loadEnv(mode, process.cwd(), 'PORT')

  return {
    plugins: [react()],
    // Un port demandé mais déjà pris donne une erreur, au lieu d'en changer sans prévenir.
    server: PORT ? { port: Number(PORT), strictPort: true } : {},
  }
})
