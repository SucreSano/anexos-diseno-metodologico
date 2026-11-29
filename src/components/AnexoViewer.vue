<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useUiStore } from '../stores/ui'
import { useAnexoAcciones } from '../composables/useAnexoAcciones'
import { urlPdf } from '../utils/format'

const props = defineProps({
  anexo: { type: Object, required: true }
})

const ui = useUiStore()
const acciones = useAnexoAcciones()
const botonCerrar = ref(null)

const src = computed(() => `${urlPdf(props.anexo)}#view=FitH`)

function alPulsarTecla(evento) {
  if (evento.key === 'Escape') ui.cerrarAnexo()
}

onMounted(() => {
  document.addEventListener('keydown', alPulsarTecla)
  document.body.style.overflow = 'hidden'
  if (botonCerrar.value) botonCerrar.value.focus()
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', alPulsarTecla)
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <div
      class="visor-fondo"
      role="dialog"
      aria-modal="true"
      :aria-label="`Visor del anexo: ${anexo.titulo}`"
      @click.self="ui.cerrarAnexo()"
    >
      <div class="visor-panel">
        <header class="visor-cabecera">
          <span class="anexo-icono" style="width: 42px; height: 42px; font-size: 1.15rem" aria-hidden="true">
            <i class="bi bi-file-earmark-pdf"></i>
          </span>
          <div class="flex-grow-1" style="min-width: 0">
            <h2 class="visor-titulo">{{ anexo.titulo }}</h2>
          </div>
          <button
            ref="botonCerrar"
            type="button"
            class="btn-icono flex-shrink-0"
            aria-label="Cerrar visor"
            @click="ui.cerrarAnexo()"
          >
            <i class="bi bi-x-lg" aria-hidden="true"></i>
          </button>
        </header>

        <div class="visor-cuerpo">
          <iframe :src="src" :title="`Documento PDF: ${anexo.titulo}`"></iframe>
        </div>

        <footer class="visor-pie">
          <div class="d-flex flex-wrap gap-2">
            <button type="button" class="btn btn-contorno btn-sm" @click="acciones.compartir(anexo)">
              <i class="bi bi-share me-1" aria-hidden="true"></i>Compartir
            </button>
            <a
              :href="urlPdf(anexo)"
              target="_blank"
              rel="noopener"
              class="btn btn-contorno btn-sm"
            >
              <i class="bi bi-box-arrow-up-right me-1" aria-hidden="true"></i>Abrir en pestaña
            </a>
            <button type="button" class="btn btn-cyan btn-sm" @click="acciones.descargar(anexo)">
              <i class="bi bi-download me-1" aria-hidden="true"></i>Descargar
            </button>
          </div>
        </footer>
      </div>
    </div>
  </Teleport>
</template>
