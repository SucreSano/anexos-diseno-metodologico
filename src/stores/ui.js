import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { CLAVES, guardarTexto, leerTexto } from '../utils/storage'

const VISTAS = ['inicio', 'catalogo', 'favoritos', 'historial']

function temaInicial() {
  const guardado = leerTexto(CLAVES.tema, '')
  if (guardado === 'light' || guardado === 'dark') return guardado
  try {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light'
    }
  } catch {
    // sin preferencia del sistema
  }
  return 'dark'
}

function vistaDesdeHash() {
  if (typeof window === 'undefined') return 'inicio'
  const hash = window.location.hash.replace(/^#\/?/, '').split('?')[0]
  return VISTAS.includes(hash) ? hash : 'inicio'
}

function aplicarTema(valor) {
  if (typeof document === 'undefined') return
  document.documentElement.setAttribute('data-bs-theme', valor)
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', valor === 'dark' ? '#050b16' : '#eef4fb')
}

export const useUiStore = defineStore('ui', () => {
  const tema = ref(temaInicial())
  const vista = ref(vistaDesdeHash())
  const menuAbierto = ref(false)
  const asistenteAbierto = ref(false)
  const anexoActivo = ref(null)
  const toast = ref(null)
  let temporizadorToast = null

  aplicarTema(tema.value)

  const esOscuro = computed(() => tema.value === 'dark')

  function alternarTema() {
    tema.value = tema.value === 'dark' ? 'light' : 'dark'
    aplicarTema(tema.value)
    guardarTexto(CLAVES.tema, tema.value)
  }

  function navegar(destino) {
    const siguiente = VISTAS.includes(destino) ? destino : 'inicio'
    vista.value = siguiente
    menuAbierto.value = false
    if (typeof window === 'undefined') return
    const hash = siguiente === 'inicio' ? '#/' : `#/${siguiente}`
    if (window.location.hash !== hash) {
      window.location.hash = hash
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  function sincronizarHash() {
    vista.value = vistaDesdeHash()
  }

  function alternarMenu() {
    menuAbierto.value = !menuAbierto.value
  }

  function cerrarMenu() {
    menuAbierto.value = false
  }

  function alternarAsistente(valor) {
    asistenteAbierto.value = typeof valor === 'boolean' ? valor : !asistenteAbierto.value
  }

  function actualizarParametro(clave, valor) {
    if (typeof window === 'undefined') return
    const url = new URL(window.location.href)
    if (valor) url.searchParams.set(clave, valor)
    else url.searchParams.delete(clave)
    window.history.replaceState({}, '', url)
  }

  function abrirAnexo(id) {
    anexoActivo.value = id
    actualizarParametro('anexo', id)
  }

  function cerrarAnexo() {
    anexoActivo.value = null
    actualizarParametro('anexo', null)
  }

  function notificar(texto, tipo = 'info') {
    toast.value = { id: Date.now(), texto, tipo }
    if (temporizadorToast) clearTimeout(temporizadorToast)
    temporizadorToast = setTimeout(() => {
      toast.value = null
    }, 3400)
  }

  return {
    tema,
    esOscuro,
    vista,
    menuAbierto,
    asistenteAbierto,
    anexoActivo,
    toast,
    alternarTema,
    navegar,
    sincronizarHash,
    alternarMenu,
    cerrarMenu,
    alternarAsistente,
    abrirAnexo,
    cerrarAnexo,
    notificar
  }
})
