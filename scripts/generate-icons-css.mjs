/**
 * Genera src/styles/icons.css con solo los iconos de Bootstrap Icons
 * utilizados en los componentes. Evita cargar las ~2000 reglas completas
 * y permite servir las fuentes desde src/assets/fonts.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)))
const cssFuente = fs.readFileSync(
  path.join(root, 'node_modules', 'bootstrap-icons', 'font', 'bootstrap-icons.css'),
  'utf8'
)

const extras = [
  'house-door',
  'clock-history',
  'shield-check',
  'clipboard2-pulse',
  'tools',
  'journal-check',
  'translate',
  'exclamation-triangle'
]

const usados = new Set(extras)

function recorrer(dir) {
  for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
    const ruta = path.join(dir, entrada.name)
    if (entrada.isDirectory()) {
      recorrer(ruta)
    } else if (entrada.name.endsWith('.vue') || entrada.name.endsWith('.js')) {
      const contenido = fs.readFileSync(ruta, 'utf8')
      for (const coincidencia of contenido.matchAll(/\bbi-([a-z0-9-]+)\b/g)) {
        usados.add(coincidencia[1])
      }
    }
  }
}

recorrer(path.join(root, 'src'))

const reglas = new Map()
for (const coincidencia of cssFuente.matchAll(/\.bi-([a-z0-9-]+)::before\s*\{\s*content:\s*"([^"]+)";\s*\}/g)) {
  reglas.set(coincidencia[1], coincidencia[2])
}

const disponibles = [...usados].filter((nombre) => reglas.has(nombre)).sort()

const lineas = [
  '/* Generado por scripts/generate-icons-css.mjs · Bootstrap Icons (MIT) */',
  '@font-face {',
  "  font-family: 'bootstrap-icons';",
  '  font-display: block;',
  "  src: url('../assets/fonts/bootstrap-icons.woff2') format('woff2'),",
  "       url('../assets/fonts/bootstrap-icons.woff') format('woff');",
  '}',
  '',
  '.bi::before,',
  '[class^="bi-"]::before,',
  '[class*=" bi-"]::before {',
  '  display: inline-block;',
  '  font-family: bootstrap-icons !important;',
  '  font-style: normal;',
  '  font-weight: normal !important;',
  '  font-variant: normal;',
  '  text-transform: none;',
  '  line-height: 1;',
  '  vertical-align: -0.125em;',
  '  -webkit-font-smoothing: antialiased;',
  '  -moz-osx-font-smoothing: grayscale;',
  '}',
  ''
]

for (const nombre of disponibles) {
  lineas.push(`.bi-${nombre}::before { content: "${reglas.get(nombre)}"; }`)
}

fs.mkdirSync(path.join(root, 'src', 'styles'), { recursive: true })
fs.writeFileSync(path.join(root, 'src', 'styles', 'icons.css'), lineas.join('\n') + '\n', 'utf8')
console.log(`icons.css generado con ${disponibles.length} iconos`)
