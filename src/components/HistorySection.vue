<script setup>
import { computed } from 'vue'
import { useCatalogStore } from '../stores/catalog'
import { useHistoryStore } from '../stores/history'
import { useUiStore } from '../stores/ui'
import { useAnexoAcciones } from '../composables/useAnexoAcciones'
import { formatearFechaHora } from '../utils/format'

const catalog = useCatalogStore()
const historial = useHistoryStore()
const ui = useUiStore()
const acciones = useAnexoAcciones()

const vistos = computed(() =>
  historial.vistos
    .map((item) => ({ ...item, anexo: catalog.obtener(item.id) }))
    .filter((item) => item.anexo)
)

function repetirBusqueda(texto) {
  catalog.buscar(texto)
  historial.registrarBusqueda(texto)
  ui.navegar('catalogo')
}

function limpiarTodo() {
  historial.limpiarTodo()
  ui.notificar('Historial eliminado', 'ok')
}
</script>

<template>
  <section class="seccion container" aria-labelledby="titulo-historial">
    <div class="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
      <div>
        <h2 id="titulo-historial" class="seccion-titulo">Historial de consultas</h2>
      </div>
      <button v-if="historial.total" type="button" class="btn btn-contorno btn-sm" @click="limpiarTodo">
        <i class="bi bi-trash3 me-1" aria-hidden="true"></i>Borrar historial
      </button>
    </div>

    <div class="row g-4">
      <div class="col-lg-6">
        <div class="panel-historial h-100">
          <div class="panel-historial-cabecera">
            <h3 class="h6 mb-0">
              <i class="bi bi-search me-2 texto-cian" aria-hidden="true"></i>Búsquedas recientes
            </h3>
            <button
              v-if="historial.busquedas.length"
              type="button"
              class="btn btn-sutil btn-sm"
              @click="historial.limpiarBusquedas()"
            >
              Limpiar
            </button>
          </div>
          <ul v-if="historial.busquedas.length" class="lista-historial">
            <li v-for="item in historial.busquedas" :key="item.texto + item.fecha" class="item-historial">
              <i class="bi bi-arrow-return-right texto-cian" aria-hidden="true"></i>
              <button type="button" @click="repetirBusqueda(item.texto)">{{ item.texto }}</button>
              <span class="item-fecha">{{ formatearFechaHora(item.fecha) }}</span>
            </li>
          </ul>
          <p v-else class="texto-suave small p-4 mb-0">
            Aún no hay búsquedas registradas. Escribe una palabra clave en el catálogo.
          </p>
        </div>
      </div>

      <div class="col-lg-6">
        <div class="panel-historial h-100">
          <div class="panel-historial-cabecera">
            <h3 class="h6 mb-0">
              <i class="bi bi-file-earmark-text me-2 texto-cian" aria-hidden="true"></i>Documentos vistos
            </h3>
            <button
              v-if="historial.vistos.length"
              type="button"
              class="btn btn-sutil btn-sm"
              @click="historial.limpiarVistos()"
            >
              Limpiar
            </button>
          </div>
          <ul v-if="vistos.length" class="lista-historial">
            <li v-for="item in vistos" :key="item.id + item.fecha" class="item-historial">
              <i class="bi bi-file-earmark-pdf texto-cian" aria-hidden="true"></i>
              <button type="button" @click="acciones.abrir(item.anexo)">{{ item.anexo.titulo }}</button>
              <span class="item-fecha">{{ formatearFechaHora(item.fecha) }}</span>
            </li>
          </ul>
          <p v-else class="texto-suave small p-4 mb-0">
            Aún no has abierto documentos. Pulsa «Ver» en cualquier anexo del catálogo.
          </p>
        </div>
      </div>
    </div>

    <div class="text-center mt-4">
      <button type="button" class="btn btn-contorno" @click="ui.navegar('catalogo')">
        <i class="bi bi-collection me-2" aria-hidden="true"></i>Seguir explorando el catálogo
      </button>
    </div>
  </section>
</template>
