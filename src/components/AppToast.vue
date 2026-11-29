<script setup>
import { computed } from 'vue'
import { useUiStore } from '../stores/ui'

const ui = useUiStore()

const icono = computed(() => {
  if (!ui.toast) return 'bi-info-circle'
  if (ui.toast.tipo === 'ok') return 'bi-check-circle'
  if (ui.toast.tipo === 'error') return 'bi-exclamation-triangle'
  return 'bi-info-circle'
})
</script>

<template>
  <div v-if="ui.toast" class="toast-safa" role="status" aria-live="polite">
    <i :class="`bi ${icono}`" aria-hidden="true"></i>
    <span>{{ ui.toast.texto }}</span>
  </div>
</template>
