export function normalizar(valor) {
  return String(valor ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9ñ\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function palabrasClave(consulta) {
  const unicas = []
  for (const palabra of normalizar(consulta).split(' ')) {
    if (palabra.length >= 2 && !unicas.includes(palabra)) unicas.push(palabra)
  }
  return unicas
}

export function puntuarAnexo(anexo, terminos, consulta = '') {
  if (!terminos.length) return 0
  const titulo = normalizar(anexo.titulo)
  const descripcion = normalizar(anexo.descripcion)
  const categoria = normalizar(anexo.categoria)
  const etiquetas = (anexo.etiquetas || []).map(normalizar).join(' ')
  const extra = normalizar(`${anexo.anio} ${anexo.autor} ${anexo.file}`)

  let total = 0
  for (const termino of terminos) {
    let puntos = 0
    if (titulo.includes(termino)) puntos += 8
    if (etiquetas.includes(termino)) puntos += 5
    if (categoria.includes(termino)) puntos += 4
    if (descripcion.includes(termino)) puntos += 2
    if (extra.includes(termino)) puntos += 1
    if (puntos === 0) return 0
    total += puntos
  }

  const frase = normalizar(consulta)
  if (frase && titulo.includes(frase)) total += 12
  return total
}

const COMPARADORES = {
  'titulo-asc': (a, b) => a.titulo.localeCompare(b.titulo, 'es', { numeric: true }),
  'titulo-desc': (a, b) => b.titulo.localeCompare(a.titulo, 'es', { numeric: true }),
  'anio-desc': (a, b) => (b.anio || 0) - (a.anio || 0) || a.titulo.localeCompare(b.titulo, 'es', { numeric: true }),
  'anio-asc': (a, b) => (a.anio || 0) - (b.anio || 0) || a.titulo.localeCompare(b.titulo, 'es', { numeric: true })
}

export function ordenarAnexos(anexos, orden = 'relevancia') {
  const comparador = COMPARADORES[orden] || COMPARADORES['titulo-asc']
  return [...anexos].sort(comparador)
}

export function filtrarAnexos(anexos, filtros = {}) {
  const {
    consulta = '',
    categoria = 'todas',
    anio = 'todos',
    orden = 'relevancia'
  } = filtros

  const numero = normalizar(consulta).match(/^(?:anexo\s*)?0*(\d+)$/)
  if (numero) return anexos.filter(a => a.numero === Number(numero[1]))
  const terminos = palabrasClave(consulta)
  let lista = anexos.map((anexo) => ({
    anexo,
    puntos: terminos.length ? puntuarAnexo(anexo, terminos, consulta) : 0
  }))

  if (terminos.length) lista = lista.filter((item) => item.puntos > 0)
  if (categoria && categoria !== 'todas') {
    lista = lista.filter((item) => item.anexo.categoria === categoria)
  }
  if (anio && anio !== 'todos') {
    lista = lista.filter((item) => String(item.anexo.anio) === String(anio))
  }

  if (orden === 'relevancia') {
    if (terminos.length) {
      lista.sort((a, b) => b.puntos - a.puntos || a.anexo.titulo.localeCompare(b.anexo.titulo, 'es'))
    } else {
      lista.sort((a, b) => (a.anexo.numero ?? Infinity) - (b.anexo.numero ?? Infinity) || COMPARADORES['titulo-asc'](a.anexo, b.anexo))
    }
  } else {
    lista.sort((a, b) => (COMPARADORES[orden] || COMPARADORES['titulo-asc'])(a.anexo, b.anexo))
  }

  return lista.map((item) => item.anexo)
}
