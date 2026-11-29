import { useUiStore } from '../stores/ui'
import { useFavoritesStore } from '../stores/favorites'
import { useHistoryStore } from '../stores/history'
import { copiarTexto, descargarAnexo, urlCompartir } from '../utils/links'
import { urlPdf } from '../utils/format'

export function useAnexoAcciones() {
  const ui = useUiStore()
  const favoritos = useFavoritesStore()
  const historial = useHistoryStore()

  function abrir(anexo) {
    if (!anexo) return
    historial.registrarVisto(anexo.id)
    ui.abrirAnexo(anexo.id)
  }

  function descargar(anexo) {
    if (!anexo) return
    historial.registrarVisto(anexo.id)
    descargarAnexo(anexo, urlPdf(anexo))
    ui.notificar('Descarga iniciada', 'ok')
  }

  async function compartir(anexo) {
    if (!anexo) return
    const copiado = await copiarTexto(urlCompartir(anexo.id))
    ui.notificar(
      copiado ? 'Enlace del anexo copiado' : 'No se pudo copiar el enlace',
      copiado ? 'ok' : 'error'
    )
  }

  function alternarFavorito(anexo) {
    if (!anexo) return
    const activo = favoritos.alternar(anexo.id)
    ui.notificar(activo ? 'Anexo añadido a favoritos' : 'Anexo eliminado de favoritos', 'ok')
  }

  return { abrir, descargar, compartir, alternarFavorito }
}
