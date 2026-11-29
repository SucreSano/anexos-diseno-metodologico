<script setup>
import { computed } from 'vue'
import { useUiStore } from '../stores/ui'
import { useFavoritesStore } from '../stores/favorites'
import { useHistoryStore } from '../stores/history'

const ui = useUiStore()
const base = import.meta.env.BASE_URL || './'
const favoritos = useFavoritesStore()
const historial = useHistoryStore()

const enlaces = computed(() => [
  { id: 'inicio', texto: 'Inicio', icono: 'bi-house-door' },
  { id: 'catalogo', texto: 'Anexos', icono: 'bi-collection' },
  { id: 'favoritos', texto: 'Favoritos', icono: 'bi-heart', contador: favoritos.cantidad },
  { id: 'historial', texto: 'Historial', icono: 'bi-clock-history', contador: historial.total }
])

function ir(id) {
  ui.navegar(id)
}
</script>

<template>
  <header class="cabecera">
    <div class="container">
      <div class="d-flex align-items-center justify-content-between gap-3 py-2">
        <button class="marca logos-institucionales btn p-0 border-0" type="button" @click="ir('inicio')" aria-label="Ir al inicio">
          <img :src="`${base}imagenes/ministerio.png`" alt="Ministerio de Educación de Bolivia" class="logo-ministerio" />
          <img :src="`${base}imagenes/esfm.png`" alt="ESFM Mariscal Sucre" class="logo-esfm" />
          <img :src="`${base}imagenes/electricidad.png`" alt="Electricidad y Electrónica" class="logo-electricidad" />
        </button>

        <nav class="nav-safa d-none d-lg-flex" aria-label="Navegación principal">
          <button
            v-for="enlace in enlaces"
            :key="enlace.id"
            type="button"
            class="nav-link"
            :class="{ activo: ui.vista === enlace.id }"
            :aria-current="ui.vista === enlace.id ? 'page' : undefined"
            @click="ir(enlace.id)"
          >
            <i :class="`bi ${enlace.icono} me-1`" aria-hidden="true"></i>
            {{ enlace.texto }}
            <span v-if="enlace.contador" class="contador-nav">{{ enlace.contador }}</span>
          </button>
        </nav>

        <div class="d-flex align-items-center gap-2">
          <button
            type="button"
            class="btn-icono"
            :aria-label="ui.esOscuro ? 'Activar modo claro' : 'Activar modo oscuro'"
            :title="ui.esOscuro ? 'Modo claro' : 'Modo oscuro'"
            @click="ui.alternarTema()"
          >
            <i :class="ui.esOscuro ? 'bi bi-sun' : 'bi bi-moon-stars'" aria-hidden="true"></i>
          </button>
          <button
            type="button"
            class="btn-icono d-lg-none"
            :aria-expanded="ui.menuAbierto"
            aria-controls="menu-movil"
            aria-label="Abrir menú de navegación"
            @click="ui.alternarMenu()"
          >
            <i :class="ui.menuAbierto ? 'bi bi-x-lg' : 'bi bi-list'" aria-hidden="true"></i>
          </button>
        </div>
      </div>

      <nav
        v-show="ui.menuAbierto"
        id="menu-movil"
        class="menu-movil d-lg-none nav-safa flex-column align-items-stretch"
        aria-label="Navegación móvil"
      >
        <button
          v-for="enlace in enlaces"
          :key="enlace.id"
          type="button"
          class="nav-link text-start"
          :class="{ activo: ui.vista === enlace.id }"
          @click="ir(enlace.id)"
        >
          <i :class="`bi ${enlace.icono} me-2`" aria-hidden="true"></i>
          {{ enlace.texto }}
          <span v-if="enlace.contador" class="contador-nav">{{ enlace.contador }}</span>
        </button>
      </nav>
    </div>
  </header>
</template>
