<script setup>
import { useCatalogStore } from '../stores/catalog'
import { useHistoryStore } from '../stores/history'
import AnexoCard from './AnexoCard.vue'
const catalog = useCatalogStore()
const historial = useHistoryStore()
function registrarBusqueda() { historial.registrarBusqueda(catalog.busqueda) }
</script>
<template>
  <section class="seccion container catalogo-institucional" aria-labelledby="titulo-catalogo">
    <div class="catalogo-cabecera">
      <h2 id="titulo-catalogo" class="seccion-titulo mb-0">Anexos <span class="total-anexos">{{ catalog.total }}</span></h2>
      <form class="buscador catalogo-buscador" role="search" @submit.prevent="registrarBusqueda">
        <i class="bi bi-search" aria-hidden="true"></i>
        <label for="busqueda-catalogo" class="visually-hidden">Buscar anexos</label>
        <input id="busqueda-catalogo" v-model="catalog.busqueda" type="search" class="form-control" placeholder="Buscar anexos…" autocomplete="off" @change="registrarBusqueda" />
        <button v-if="catalog.busqueda" type="button" class="btn btn-sutil btn-sm" aria-label="Limpiar búsqueda" @click="catalog.busqueda = ''"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
      </form>
    </div>
    <div v-if="catalog.resultados.length" class="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3">
      <div v-for="anexo in catalog.resultados" :key="anexo.id" class="col"><AnexoCard :anexo="anexo" /></div>
    </div>
    <div v-else class="estado-vacio">
      <i class="bi bi-file-earmark-pdf icono d-block mb-2" aria-hidden="true"></i>
      <h3 class="h6 mb-0">{{ catalog.total ? 'No se encontraron anexos.' : 'Aún no hay anexos disponibles.' }}</h3>
    </div>
  </section>
</template>
