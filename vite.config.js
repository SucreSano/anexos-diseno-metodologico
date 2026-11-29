import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { ANEXOS as FIXTURES } from './tests/fixtures.js'
const root = fileURLToPath(new URL('.', import.meta.url))
const anexosDir = path.join(root, 'public', 'anexos')
const VIRTUAL_ID = 'virtual:anexos-manifest'
const RESOLVED_ID = '\0' + VIRTUAL_ID

function leerCatalogo() {
  const args = [path.join(root, 'scripts', 'leer-anexos.py'), anexosDir]
  const comandos = process.env.PYTHON ? [[process.env.PYTHON, []]] : process.platform === 'win32' ? [['py', ['-3']], ['python', []], ['python3', []]] : [['python3', []], ['python', []]]
  for (const [cmd, prefijo] of comandos) {
    const proc = spawnSync(cmd, [...prefijo, ...args], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })
    if (proc.error?.code === 'ENOENT') continue
    if (proc.status !== 0) throw new Error(`No se pudo leer los anexos. Instala Python y ejecuta python -m pip install -r requirements.txt.\n${proc.stderr || proc.error || ''}`)
    if (proc.stderr) console.warn(proc.stderr.trim())
    return JSON.parse(proc.stdout)
  }
  throw new Error('Instala Python 3 y pypdf (python -m pip install -r requirements.txt).')
}
function pluginAnexos(esPrueba) {
  let datos
  const leer = () => esPrueba ? { anexos: FIXTURES, demo: false } : leerCatalogo()
  return {
    name: 'anexos-metodologicos',
    resolveId(id) { return id === VIRTUAL_ID ? RESOLVED_ID : null },
    load(id) { if (id === RESOLVED_ID) return `export default ${JSON.stringify(datos || (datos = leer()))}`; return null },
    buildStart() { datos = leer() },
    configureServer(server) {
      server.watcher.add(anexosDir)
      let timer
      const refrescar = archivo => {
        if (path.dirname(path.resolve(archivo)) !== anexosDir || !/\.pdf$/i.test(archivo)) return
        clearTimeout(timer)
        timer = setTimeout(() => {
          try {
            datos = leer()
            const mod = server.moduleGraph.getModuleById(RESOLVED_ID)
            if (mod) server.moduleGraph.invalidateModule(mod)
            server.ws.send({ type: 'full-reload' })
          } catch (error) { console.error(error) }
        }, 350)
      }
      for (const evento of ['add', 'unlink', 'change']) server.watcher.on(evento, refrescar)
    }
  }
}
export default defineConfig(({mode}) => ({
  base: './', plugins: [vue(), pluginAnexos(mode === 'test')],
  build: { outDir: 'dist', assetsDir: 'assets' },
  test: { environment: 'jsdom', globals: true, include: ['tests/**/*.spec.js'], css: false, testTimeout: 20000, hookTimeout: 20000, maxWorkers: 1 }
}))
