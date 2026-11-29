const disponible = () => {
  try {
    return typeof window !== 'undefined' && !!window.localStorage
  } catch {
    return false
  }
}

export function leerJSON(clave, valorPorDefecto) {
  if (!disponible()) return valorPorDefecto
  try {
    const crudo = window.localStorage.getItem(clave)
    if (!crudo) return valorPorDefecto
    return JSON.parse(crudo)
  } catch {
    return valorPorDefecto
  }
}

export function guardarJSON(clave, valor) {
  if (!disponible()) return false
  try {
    window.localStorage.setItem(clave, JSON.stringify(valor))
    return true
  } catch {
    return false
  }
}

export function leerTexto(clave, valorPorDefecto = '') {
  if (!disponible()) return valorPorDefecto
  try {
    return window.localStorage.getItem(clave) ?? valorPorDefecto
  } catch {
    return valorPorDefecto
  }
}

export function guardarTexto(clave, valor) {
  if (!disponible()) return false
  try {
    window.localStorage.setItem(clave, valor)
    return true
  } catch {
    return false
  }
}

export const CLAVES = {
  tema: 'safa:tema',
  favoritos: 'safa:favoritos',
  busquedas: 'safa:historial-busquedas',
  vistos: 'safa:historial-vistos',
  filtros: 'safa:filtros'
}
