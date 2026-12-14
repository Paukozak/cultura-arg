import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { readdirSync } from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

// Módulo virtual `virtual:fotos-destacados`: { nombre-sin-extensión-en-
// minúscula: nombre real del archivo } de public/fotos-destacados/. Deja que
// destacados-curados.json apunte a una foto por su nombre sin que importe la
// extensión ni las mayúsculas (`chaco3.jpeg` encuentra `chaco3.jpg`,
// `salta1.jpg` encuentra `salta1.JPG`): en Windows/macOS esas diferencias no
// molestan, pero en Linux (Vercel) sí — la foto se veía local y daba 404 en el
// deploy. Se lee una vez al arrancar: una foto agregada con `npm run dev`
// andando pide reiniciarlo.
function fotosDestacadosPlugin(): Plugin {
  const idVirtual = 'virtual:fotos-destacados'
  const idResuelto = `\0${idVirtual}`
  let raiz = process.cwd()
  return {
    name: 'fotos-destacados-manifest',
    configResolved(config) {
      raiz = config.root
    },
    resolveId(id) {
      if (id === idVirtual) return idResuelto
    },
    load(id) {
      if (id !== idResuelto) return
      const archivos: Record<string, string> = {}
      const dir = path.join(raiz, 'public', 'fotos-destacados')
      for (const archivo of readdirSync(dir).sort()) {
        const clave = path.parse(archivo).name.toLowerCase()
        archivos[clave] ??= archivo
      }
      return `export default ${JSON.stringify(archivos)}`
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), fotosDestacadosPlugin()],
  build: {
    // El chunk `indice-busqueda` (~1MB, ~186kB con gzip) es el índice de datos
    // del buscador: ya se carga con import() dinámico solo al buscar, así que
    // el aviso por superar los 500kB es ruido. Se sube el límite justo por
    // encima para que avise si aparece otro chunk grande.
    chunkSizeWarningLimit: 1100,
    rollupOptions: {
      output: {
        // Separa las librerías grandes en sus propios chunks (cacheables
        // aparte, no reempaquetados en cada build del código de la app) en
        // vez de dejar que engrosen el chunk principal.
        manualChunks(id) {
          // Los datos del mapa cambian mucho menos que el código: aparte,
          // siguen en la cache del navegador entre despliegues.
          if (/src\/data\/[^/]+-(resumen|detalle)\.json$/.test(id))
            return 'datos-mapa'
          if (!id.includes('node_modules')) return
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id))
            return 'vendor-react'
          if (id.includes('node_modules/motion')) return 'vendor-motion'
          if (
            /node_modules\/d3-(geo|scale|array|interpolate|color|format|time)\//.test(
              id,
            )
          )
            return 'vendor-d3'
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
  },
})
