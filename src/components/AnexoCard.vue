<script setup>
import { computed } from 'vue'
import { useFavoritesStore } from '../stores/favorites'
import { useAnexoAcciones } from '../composables/useAnexoAcciones'

const props = defineProps({
  anexo: { type: Object, required: true }
})

const favoritos = useFavoritesStore()
const acciones = useAnexoAcciones()

const esFavorito = computed(() => favoritos.tiene(props.anexo.id))
</script>

<template>
  <article class="anexo-card h-100">
    <div class="anexo-portada">
      <span class="anexo-icono" aria-hidden="true">
        <i class="bi bi-file-earmark-pdf"></i>
      </span>
      <button
        type="button"
        class="btn-favorito"
        :class="{ activo: esFavorito }"
        :aria-pressed="esFavorito"
        :aria-label="esFavorito ? `Quitar ${anexo.titulo} de favoritos` : `Añadir ${anexo.titulo} a favoritos`"
        :title="esFavorito ? 'Quitar de favoritos' : 'Añadir a favoritos'"
        @click="acciones.alternarFavorito(anexo)"
      >
        <i :class="esFavorito ? 'bi bi-heart-fill' : 'bi bi-heart'" aria-hidden="true"></i>
      </button>
    </div>

    <div class="anexo-cuerpo">
      <h3 class="anexo-titulo">
        <button
          type="button"
          class="btn btn-link p-0 text-start text-decoration-none anexo-enlace"
          @click="acciones.abrir(anexo)"
        >
          {{ anexo.titulo }}
        </button>
      </h3>

      <div class="anexo-pie">
        <span class="anexo-meta">
          PDF
        </span>
        <div class="anexo-acciones">
          <button
            type="button"
            class="btn-accion"
            title="Compartir enlace"
            aria-label="Copiar enlace para compartir"
            @click="acciones.compartir(anexo)"
          >
            <i class="bi bi-share" aria-hidden="true"></i>
          </button>
          <button
            type="button"
            class="btn-accion"
            title="Descargar PDF"
            aria-label="Descargar PDF"
            @click="acciones.descargar(anexo)"
          >
            <i class="bi bi-download" aria-hidden="true"></i>
          </button>
          <button type="button" class="btn btn-cyan btn-sm px-3 ms-1" @click="acciones.abrir(anexo)">
            Ver
          </button>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.anexo-enlace {
  color: var(--safa-texto);
  font-weight: 700;
}

.anexo-enlace:hover {
  color: var(--safa-cian);
}
</style>
