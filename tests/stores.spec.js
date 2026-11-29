import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { useFavoritesStore } from '../src/stores/favorites'
import { useHistoryStore } from '../src/stores/history'
import { useChatStore } from '../src/stores/chat'
import { useCatalogStore } from '../src/stores/catalog'
import { useUiStore } from '../src/stores/ui'
import { CLAVES } from '../src/utils/storage'
import { ANEXOS } from './fixtures'

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
})

describe('store de favoritos', () => {
  it('añade y quita favoritos sin duplicados', () => {
    const favoritos = useFavoritesStore()
    expect(favoritos.cantidad).toBe(0)

    favoritos.alternar('a-1')
    favoritos.alternar('a-2')
    expect(favoritos.ids).toEqual(['a-2', 'a-1'])

    favoritos.alternar('a-1')
    expect(favoritos.ids).toEqual(['a-2'])
    expect(favoritos.tiene('a-1')).toBe(false)
  })

  it('persiste los favoritos en localStorage', async () => {
    const favoritos = useFavoritesStore()
    favoritos.alternar('a-2')
    await nextTick()
    expect(JSON.parse(localStorage.getItem(CLAVES.favoritos))).toEqual(['a-2'])
  })
})

describe('store de historial', () => {
  it('registra búsquedas sin repetir y limita la lista', () => {
    const historial = useHistoryStore()
    historial.registrarBusqueda('batería')
    historial.registrarBusqueda('BATERÍA')
    expect(historial.busquedas).toHaveLength(1)

    for (let i = 0; i < 20; i += 1) historial.registrarBusqueda(`consulta ${i}`)
    expect(historial.busquedas).toHaveLength(12)
  })

  it('registra documentos vistos y los persiste', async () => {
    const historial = useHistoryStore()
    historial.registrarVisto('a-1')
    historial.registrarVisto('a-2')
    historial.registrarVisto('a-1')
    expect(historial.vistos.map((item) => item.id)).toEqual(['a-1', 'a-2'])

    await nextTick()
    expect(JSON.parse(localStorage.getItem(CLAVES.vistos))).toHaveLength(2)
  })

  it('ignora búsquedas demasiado cortas', () => {
    const historial = useHistoryStore()
    historial.registrarBusqueda('a')
    expect(historial.busquedas).toEqual([])
  })
})

describe('store del catálogo', () => {
  it('carga el catálogo de prueba', () => {
    const catalog = useCatalogStore()
    expect(catalog.total).toBe(ANEXOS.length)
    expect(catalog.categorias.length).toBeGreaterThan(0)
    expect(catalog.anios.length).toBeGreaterThan(0)
  })

  it('filtra, ordena y limpia los filtros', () => {
    const catalog = useCatalogStore()
    catalog.buscar('electricidad')
    expect(catalog.cantidadResultados).toBeGreaterThan(0)
    expect(catalog.hayFiltros).toBe(true)

    catalog.categoria = 'Seguridad'
    expect(catalog.resultados.every((anexo) => anexo.categoria === 'Seguridad')).toBe(true)

    catalog.limpiarFiltros()
    expect(catalog.busqueda).toBe('')
    expect(catalog.categoria).toBe('todas')
    expect(catalog.hayFiltros).toBe(false)
  })

  it('encuentra anexos por identificador', () => {
    const catalog = useCatalogStore()
    const primero = catalog.anexos[0]
    expect(catalog.obtener(primero.id)?.titulo).toBe(primero.titulo)
    expect(catalog.obtener('no-existe')).toBeNull()
  })
})

describe('store del asistente', () => {
  it('añade el mensaje del usuario y la respuesta del asistente', () => {
    const chat = useChatStore()
    chat.enviar('seguridad', {
      anexos: ANEXOS,
      favoritos: [],
      historial: [],
      categorias: ['Seguridad']
    })
    expect(chat.mensajes).toHaveLength(3)
    expect(chat.mensajes[1].rol).toBe('usuario')
    expect(chat.mensajes[2].rol).toBe('asistente')
    expect(chat.mensajes[2].anexos.length).toBeGreaterThan(0)

    chat.limpiar()
    expect(chat.mensajes).toHaveLength(1)
  })
})

describe('store de interfaz', () => {
  it('alterna el tema y lo persiste', async () => {
    const ui = useUiStore()
    const inicial = ui.tema
    ui.alternarTema()
    expect(ui.tema).not.toBe(inicial)
    await nextTick()
    expect(localStorage.getItem(CLAVES.tema)).toBe(ui.tema)
    expect(document.documentElement.getAttribute('data-bs-theme')).toBe(ui.tema)
  })

  it('abre y cierra el visor de un anexo', () => {
    const ui = useUiStore()
    ui.abrirAnexo('a-1')
    expect(ui.anexoActivo).toBe('a-1')
    expect(window.location.search).toContain('anexo=a-1')
    ui.cerrarAnexo()
    expect(ui.anexoActivo).toBeNull()
    expect(window.location.search).not.toContain('anexo=')
  })
})
