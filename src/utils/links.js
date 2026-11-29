export function urlCompartir(id) {
  const url = new URL(window.location.href)
  url.hash = ''
  url.search = ''
  url.searchParams.set('anexo', id)
  return url.toString()
}

export function idDesdeUrl() {
  try {
    const params = new URLSearchParams(window.location.search)
    return params.get('anexo')
  } catch {
    return null
  }
}

export async function copiarTexto(texto) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(texto)
      return true
    }
  } catch {
    // se intenta el método alternativo
  }

  try {
    const area = document.createElement('textarea')
    area.value = texto
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const exito = document.execCommand('copy')
    document.body.removeChild(area)
    return exito
  } catch {
    return false
  }
}

export function descargarAnexo(anexo, url) {
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = anexo.file
  enlace.rel = 'noopener'
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
}
