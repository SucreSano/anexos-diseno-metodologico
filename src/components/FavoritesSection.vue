<script setup>
import { computed } from 'vue'
import { useFavoritesStore } from '../stores/favorites'
import { useCatalogStore } from '../stores/catalog'
import { useUiStore } from '../stores/ui'
import AnexoCard from './AnexoCard.vue'

const favoritos = useFavoritesStore()
const catalog = useCatalogStore()
const ui = useUiStore()

const lista = computed(() =>
  favoritos.ids.map((id) => catalog.obtener(id)).filter(Boolean)
)

function limpiar() {
  favoritos.limpiar()
  ui.notificar('Lista de favoritos vaciada', 'ok')
}
</script>

<template>
  <section class="seccion container" aria-labelledby="titulo-favoritos">
    <div class="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
      <div>
        <h2 id="titulo-favoritos" class="seccion-titulo">Anexos favoritos</h2>
      </div>
      <button v-if="lista.length" type="button" class="btn btn-contorno btn-sm" @click="limpiar">
        <i class="bi bi-trash3 me-1" aria-hidden="true"></i>Vaciar favoritos
      </button>
    </div>

    <div v-if="lista.length" class="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-4">
      <div v-for="anexo in lista" :key="anexo.id" class="col">
        <AnexoCard :anexo="anexo" />
      </div>
    </div>

    <div v-else class="estado-vacio">
      <i class="bi bi-heart icono d-block mb-2" aria-hidden="true"></i>
      <h3 class="h5 mb-2">Todavía no tienes favoritos</h3>
      <p class="texto-suave mb-3">
        Pulsa el corazón de cualquier anexo para guardarlo aquí. Tus favoritos se conservan en este
        dispositivo.
      </p>
      <button type="button" class="btn btn-cyan" @click="ui.navegar('catalogo')">
        <i class="bi bi-collection me-2" aria-hidden="true"></i>Ir al catálogo
      </button>
    </div>
  </section>
</template>
