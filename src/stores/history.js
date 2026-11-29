import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { CLAVES, guardarJSON, leerJSON } from '../utils/storage'

const MAXIMO = 12

function listaInicial(clave) {
  const valor = leerJSON(clave, [])
  return Array.isArray(valor) ? valor : []
}

export const useHistoryStore = defineStore('history', () => {
  const busquedas = ref(listaInicial(CLAVES.busquedas))
  const vistos = ref(listaInicial(CLAVES.vistos))

  const total = computed(() => busquedas.value.length + vistos.value.length)

  watch(busquedas, (valor) => guardarJSON(CLAVES.busquedas, valor), { deep: true })
  watch(vistos, (valor) => guardarJSON(CLAVES.vistos, valor), { deep: true })

  function registrarBusqueda(texto) {
    const limpio = String(texto ?? '').trim()
    if (limpio.length < 2) return
    busquedas.value = [
      { texto: limpio, fecha: new Date().toISOString() },
      ...busquedas.value.filter(
        (item) => String(item.texto).toLowerCase() !== limpio.toLowerCase()
      )
    ].slice(0, MAXIMO)
  }

  function registrarVisto(id) {
    if (!id) return
    vistos.value = [
      { id, fecha: new Date().toISOString() },
      ...vistos.value.filter((item) => item.id !== id)
    ].slice(0, MAXIMO)
  }

  function limpiarBusquedas() {
    busquedas.value = []
  }

  function limpiarVistos() {
    vistos.value = []
  }

  function limpiarTodo() {
    busquedas.value = []
    vistos.value = []
  }

  return {
    busquedas,
    vistos,
    total,
    registrarBusqueda,
    registrarVisto,
    limpiarBusquedas,
    limpiarVistos,
    limpiarTodo
  }
})
