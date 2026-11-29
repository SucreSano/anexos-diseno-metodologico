import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import AnexoCard from '../src/components/AnexoCard.vue'
import { useFavoritesStore } from '../src/stores/favorites'
import { useUiStore } from '../src/stores/ui'
import { ANEXOS } from './fixtures'

let pinia

beforeEach(() => {
  localStorage.clear()
  pinia = createPinia()
  setActivePinia(pinia)
})

describe('AnexoCard', () => {
  it('muestra la información del anexo', () => {
    const wrapper = mount(AnexoCard, {
      props: { anexo: ANEXOS[0] },
      global: { plugins: [pinia] }
    })

    expect(wrapper.text()).toContain(ANEXOS[0].titulo)
    expect(wrapper.text()).toContain('PDF')
  })

  it('marca y desmarca el favorito', async () => {
    const wrapper = mount(AnexoCard, {
      props: { anexo: ANEXOS[0] },
      global: { plugins: [pinia] }
    })
    const favoritos = useFavoritesStore()
    const boton = wrapper.find('button[aria-label^="Añadir"]')

    await boton.trigger('click')
    expect(favoritos.tiene(ANEXOS[0].id)).toBe(true)
    expect(wrapper.find('button[aria-label^="Quitar"]').exists()).toBe(true)
  })

  it('abre el visor al pulsar Ver', async () => {
    const wrapper = mount(AnexoCard, {
      props: { anexo: ANEXOS[1] },
      global: { plugins: [pinia] }
    })
    const ui = useUiStore()
    const botonVer = wrapper.findAll('button').find((boton) => boton.text() === 'Ver')

    await botonVer.trigger('click')
    expect(ui.anexoActivo).toBe(ANEXOS[1].id)
  })
})
