import { ref } from 'vue'
import { defineStore } from 'pinia'
import { responderChat } from '../utils/chatEngine'

const BIENVENIDA = {
  id: 1,
  rol: 'asistente',
  texto:
    '¿Qué anexo buscas? Escribe una palabra clave o su número.',
  anexos: [],
  sugerencias: ['Todos los anexos', 'Favoritos', 'Historial']
}

export const useChatStore = defineStore('chat', () => {
  const mensajes = ref([{ ...BIENVENIDA }])
  let contador = 2

  function enviar(texto, contexto = {}) {
    const limpio = String(texto ?? '').trim()
    if (!limpio) return
    mensajes.value.push({
      id: contador++,
      rol: 'usuario',
      texto: limpio,
      anexos: [],
      sugerencias: []
    })
    const respuesta = responderChat(limpio, contexto)
    mensajes.value.push({
      id: contador++,
      rol: 'asistente',
      ...respuesta
    })
  }

  function limpiar() {
    mensajes.value = [{ ...BIENVENIDA }]
    contador = 2
  }

  return { mensajes, enviar, limpiar }
})
