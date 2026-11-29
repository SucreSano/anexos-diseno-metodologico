<script setup>
import { nextTick, ref, watch } from 'vue'
import { useUiStore } from '../stores/ui'
import { useCatalogStore } from '../stores/catalog'
import { useChatStore } from '../stores/chat'
import { useFavoritesStore } from '../stores/favorites'
import { useHistoryStore } from '../stores/history'
import { useAnexoAcciones } from '../composables/useAnexoAcciones'

const ui = useUiStore()
const catalog = useCatalogStore()
const chat = useChatStore()
const favoritos = useFavoritesStore()
const historial = useHistoryStore()
const acciones = useAnexoAcciones()

const entrada = ref('')
const listaMensajes = ref(null)

function enviar(texto) {
  const limpio = String(texto ?? entrada.value).trim()
  if (!limpio) return
  chat.enviar(limpio, {
    anexos: catalog.anexos,
    favoritos: favoritos.ids,
    historial: historial.vistos,
    categorias: catalog.categorias.map((categoria) => categoria.nombre)
  })
  entrada.value = ''
}

function abrir(id) {
  const anexo = catalog.obtener(id)
  if (anexo) acciones.abrir(anexo)
}

watch(
  () => chat.mensajes.length,
  async () => {
    await nextTick()
    if (listaMensajes.value) {
      listaMensajes.value.scrollTop = listaMensajes.value.scrollHeight
    }
  }
)
</script>

<template>
  <button
    v-if="!ui.asistenteAbierto"
    type="button"
    class="asistente-boton"
    aria-label="Abrir asistente de búsqueda"
    aria-haspopup="dialog"
    @click="ui.alternarAsistente(true)"
  >
    <i class="bi bi-chat-dots-fill" aria-hidden="true"></i>
  </button>

  <section
    v-else
    class="asistente-panel"
    role="dialog"
    aria-modal="false"
    aria-label="Asistente local de búsqueda de anexos"
  >
    <header class="asistente-cabecera">
      <span class="asistente-avatar" aria-hidden="true">
        <i class="bi bi-robot"></i>
      </span>
      <div class="flex-grow-1" style="min-width: 0">
        <p class="mb-0 fw-semibold small">Asistente de anexos</p>
      </div>
      <button
        type="button"
        class="btn btn-sutil btn-sm"
        title="Reiniciar conversación"
        aria-label="Reiniciar conversación"
        @click="chat.limpiar()"
      >
        <i class="bi bi-arrow-counterclockwise" aria-hidden="true"></i>
      </button>
      <button
        type="button"
        class="btn btn-sutil btn-sm"
        aria-label="Cerrar asistente"
        @click="ui.alternarAsistente(false)"
      >
        <i class="bi bi-x-lg" aria-hidden="true"></i>
      </button>
    </header>

    <div ref="listaMensajes" class="asistente-mensajes" role="log" aria-live="polite">
      <div
        v-for="mensaje in chat.mensajes"
        :key="mensaje.id"
        class="mensaje"
        :class="mensaje.rol === 'usuario' ? 'mensaje-usuario' : 'mensaje-asistente'"
      >
        <p class="mb-0">{{ mensaje.texto }}</p>

        <div v-if="mensaje.anexos && mensaje.anexos.length" class="mensaje-resultados">
          <button
            v-for="id in mensaje.anexos"
            :key="id"
            type="button"
            class="mensaje-resultado"
            @click="abrir(id)"
          >
            <i class="bi bi-file-earmark-pdf" aria-hidden="true"></i>
            <span class="flex-grow-1">{{ catalog.obtener(id)?.titulo || id }}</span>
            <i class="bi bi-arrow-right-short" aria-hidden="true"></i>
          </button>
        </div>

        <div v-if="mensaje.sugerencias && mensaje.sugerencias.length" class="sugerencias">
          <button
            v-for="sugerencia in mensaje.sugerencias"
            :key="sugerencia"
            type="button"
            class="sugerencia"
            @click="enviar(sugerencia)"
          >
            {{ sugerencia }}
          </button>
        </div>
      </div>
    </div>

    <form class="asistente-entrada" @submit.prevent="enviar()">
      <label for="entrada-asistente" class="visually-hidden">Mensaje para el asistente</label>
      <input
        id="entrada-asistente"
        v-model="entrada"
        type="text"
        class="form-control form-control-sm"
        placeholder="Buscar por palabra clave…"
        maxlength="160"
        autocomplete="off"
      />
      <button type="submit" class="btn btn-cyan btn-sm px-3" aria-label="Enviar mensaje">
        <i class="bi bi-send" aria-hidden="true"></i>
      </button>
    </form>
  </section>
</template>
