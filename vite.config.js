import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import academyContent from './build/academy-content.js'
import prerender from './build/prerender.js'

const entry = (path) => fileURLToPath(new URL(path, import.meta.url))

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'VITE_')
  // El portal /academy/app/ trae un login demo en el bundle (auth de prototipo,
  // credenciales en data.js). No se publica: solo entra al build con el flag
  // VITE_PORTAL_DEMO=1 (`npm run build:demo`, modo "demo", ver .env.demo).
  // La página de muestra del sistema de diseño (/design/) va con el mismo flag.
  // En `npm run dev` las dos rutas se sirven igual, porque Vite sirve cualquier HTML.
  const internal = env.VITE_PORTAL_DEMO === '1'

  return {
    plugins: [
      react(),
      academyContent({ root: entry('./src/academy/content') }),
      // The two public pages are written into their HTML at build time.
      prerender({ pages: { 'index.html': 'src/App.jsx', 'academy/index.html': 'src/academy/AcademyApp.jsx' } }),
    ],
    build: {
      // No inline module-preload polyfill script, so a strict
      // `script-src 'self'` CSP (see public/_headers) has nothing to block.
      modulePreload: { polyfill: false },
      rollupOptions: {
        input: {
          main: entry('./index.html'),
          academy: entry('./academy/index.html'),
          verify: entry('./verify/index.html'),
          ...(internal
            ? {
                academyApp: entry('./academy/app/index.html'),
                design: entry('./design/index.html'),
              }
            : {}),
        },
      },
    },
  }
})
