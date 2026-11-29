import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { CLAVES, guardarJSON, leerJSON } from '../utils/storage'

export const useFavoritesStore = defineStore('favorites', () => {
  const ids = ref(leerJSON(CLAVES.favoritos, []))
  if (!Array.isArray(ids.value)) ids.value = []

  const cantidad = computed(() => ids.value.length)

  watch(
    ids,
    (valor) => {
      guardarJSON(CLAVES.favoritos, valor)
    },
    { deep: true }
  )

  function tiene(id) {
    return ids.value.includes(id)
  }

  function alternar(id) {
    if (!id) return false
    if (tiene(id)) {
      ids.value = ids.value.filter((actual) => actual !== id)
      return false
    }
    ids.value = [id, ...ids.value]
    return true
  }

  function limpiar() {
    ids.value = []
  }

  return { ids, cantidad, tiene, alternar, limpiar }
})
