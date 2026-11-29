import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import manifest from 'virtual:anexos-manifest'
import { filtrarAnexos } from '../utils/search'
import { CLAVES, guardarJSON, leerJSON } from '../utils/storage'

const filtrosPrevios = leerJSON(CLAVES.filtros, {})

export const useCatalogStore = defineStore('catalog', () => {
  const anexos = ref(manifest.anexos || [])
  const busqueda = ref(typeof filtrosPrevios.busqueda === 'string' ? filtrosPrevios.busqueda : '')
  const categoria = ref('todas')
  const anio = ref('todos')
  const orden = ref('relevancia')

  const esDemo = computed(() => manifest.demo === true || anexos.value.some((anexo) => anexo.demo))

  const categorias = computed(() => {
    const mapa = new Map()
    for (const anexo of anexos.value) {
      mapa.set(anexo.categoria, (mapa.get(anexo.categoria) || 0) + 1)
    }
    return [...mapa.entries()]
      .map(([nombre, cantidad]) => ({ nombre, cantidad }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
  })

  const anios = computed(() =>
    [...new Set(anexos.value.map((anexo) => anexo.anio).filter(Boolean))].sort((a, b) => b - a)
  )

  const resultados = computed(() =>
    filtrarAnexos(anexos.value, {
      consulta: busqueda.value,
      categoria: categoria.value,
      anio: anio.value,
      orden: orden.value
    })
  )

  const hayFiltros = computed(
    () =>
      busqueda.value.trim().length > 0 ||
      categoria.value !== 'todas' ||
      anio.value !== 'todos'
  )

  const total = computed(() => anexos.value.length)
  const cantidadResultados = computed(() => resultados.value.length)

  watch(
    [busqueda, categoria, anio, orden],
    ([nuevaBusqueda, nuevaCategoria, nuevoAnio, nuevoOrden]) => {
      guardarJSON(CLAVES.filtros, {
        busqueda: nuevaBusqueda,
        categoria: nuevaCategoria,
        anio: nuevoAnio,
        orden: nuevoOrden
      })
    }
  )

  function obtener(id) {
    return anexos.value.find((anexo) => anexo.id === id) || null
  }

  function limpiarFiltros() {
    busqueda.value = ''
    categoria.value = 'todas'
    anio.value = 'todos'
    orden.value = 'relevancia'
  }

  function buscar(texto) {
    busqueda.value = String(texto ?? '')
  }

  return {
    anexos,
    esDemo,
    busqueda,
    categoria,
    anio,
    orden,
    categorias,
    anios,
    resultados,
    hayFiltros,
    total,
    cantidadResultados,
    obtener,
    limpiarFiltros,
    buscar
  }
})
