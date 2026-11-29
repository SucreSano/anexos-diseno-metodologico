<script setup>
import { computed, onBeforeUnmount, onMounted, watch } from 'vue'
import { useUiStore } from './stores/ui'
import { useCatalogStore } from './stores/catalog'
import { idDesdeUrl } from './utils/links'
import AppHeader from './components/AppHeader.vue'
import HeroSection from './components/HeroSection.vue'
import CatalogSection from './components/CatalogSection.vue'
import FavoritesSection from './components/FavoritesSection.vue'
import HistorySection from './components/HistorySection.vue'
import AppFooter from './components/AppFooter.vue'
import ChatAssistant from './components/ChatAssistant.vue'
import AnexoViewer from './components/AnexoViewer.vue'
import AppToast from './components/AppToast.vue'

const ui = useUiStore()
const catalog = useCatalogStore()

const anexoActivo = computed(() =>
  ui.anexoActivo ? catalog.obtener(ui.anexoActivo) : null
)

function alCambiarHash() {
  ui.sincronizarHash()
}

watch(
  () => ui.vista,
  () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }
)

onMounted(() => {
  window.addEventListener('hashchange', alCambiarHash)
  ui.sincronizarHash()
  const id = idDesdeUrl()
  if (id && catalog.obtener(id)) ui.abrirAnexo(id)
})

onBeforeUnmount(() => {
  window.removeEventListener('hashchange', alCambiarHash)
})
</script>

<template>
  <div class="app-shell">
    <a class="skip-link" href="#contenido">Saltar al contenido</a>
    <AppHeader />

    <main id="contenido" class="contenido-principal">
      <template v-if="ui.vista === 'inicio'">
        <HeroSection />
        <CatalogSection />
      </template>
      <CatalogSection v-else-if="ui.vista === 'catalogo'" />
      <FavoritesSection v-else-if="ui.vista === 'favoritos'" />
      <HistorySection v-else />
    </main>

    <AppFooter />
    <ChatAssistant />
    <AnexoViewer v-if="anexoActivo" :anexo="anexoActivo" />
    <AppToast />
  </div>
</template>
