import { normalizar, palabrasClave, filtrarAnexos } from './search'

const SUGERENCIAS = ['Todos los anexos', 'Favoritos', 'Historial']

const esSaludo = (texto) => /^(hola|holi|buenas|buenos dias|buenas tardes|buenas noches|hey|que tal)\b/.test(texto)
const esAyuda = (texto) =>
  /(ayuda|como funciona|que puedes hacer|que sabes hacer|comandos|instrucciones)/.test(texto)
const esAgradecimiento = (texto) => /(gracias|muchas gracias|te agradezco)/.test(texto)
const pideFavoritos = (texto) => /(favorito|favoritos|guardados|marcados)/.test(texto)
const pideHistorial = (texto) => /(historial|recientes|ultimos|ultimas|consultado|visto)/.test(texto)
const pideCategorias = (texto) => /(categoria|categorias|temas|areas|materias)/.test(texto)

function respuesta(texto, anexos = [], sugerencias = SUGERENCIAS) {
  return { texto, anexos, sugerencias }
}

export function responderChat(mensaje, contexto = {}) {
  const { anexos = [], favoritos = [], historial = [], categorias = [] } = contexto
  const original = String(mensaje ?? '').trim()

  if (!original) {
    return respuesta(
      'Escribe una palabra clave o el número del anexo.',
      [],
      SUGERENCIAS
    )
  }

  const texto = normalizar(original)

  if (/^(todos los anexos|listar anexos|ver anexos)$/.test(texto)) {
    return respuesta(anexos.length ? 'Anexos disponibles:' : 'Aún no hay anexos disponibles.', anexos.map(a => a.id))
  }

  if (esAgradecimiento(texto)) {
    return respuesta('¡De nada! Sigo aquí si necesitas localizar otro anexo.', [], SUGERENCIAS)
  }

  if (esSaludo(texto) && palabrasClave(texto).length <= 3) {
    return respuesta(
      '¡Hola! Soy el asistente local de búsqueda de anexos. ¿Qué documento buscas?',
      [],
      SUGERENCIAS
    )
  }

  if (esAyuda(texto)) {
    return respuesta(
      'Busca por título o número; también puedes consultar favoritos e historial.',
      [],
      SUGERENCIAS
    )
  }

  if (pideFavoritos(texto)) {
    const docs = anexos.filter((anexo) => favoritos.includes(anexo.id))
    if (!docs.length) {
      return respuesta(
        'Todavía no tienes favoritos. Abre un anexo y usa el botón de corazón para guardarlo.',
        [],
        SUGERENCIAS
      )
    }
    return respuesta(
      `Tienes ${docs.length} ${docs.length === 1 ? 'anexo guardado' : 'anexos guardados'} en favoritos:`,
      docs.slice(0, 5).map((anexo) => anexo.id),
      SUGERENCIAS
    )
  }

  if (pideHistorial(texto)) {
    if (!historial.length) {
      return respuesta('Tu historial está vacío por ahora. Las búsquedas y los documentos abiertos se guardan aquí.', [], SUGERENCIAS)
    }
    return respuesta(
      'Estos son los últimos anexos que consultaste:',
      historial.slice(0, 5).map((item) => item.id).filter(Boolean),
      SUGERENCIAS
    )
  }

  if (pideCategorias(texto)) {
    return respuesta(
      categorias.length
        ? `El catálogo se organiza en estas categorías: ${categorias.join(', ')}.`
        : 'El catálogo aún no tiene categorías registradas.',
      [],
      categorias.slice(0, 4)
    )
  }

  const resultados = filtrarAnexos(anexos, { consulta: original, orden: 'relevancia' })

  if (!resultados.length) {
    return respuesta(
      `No encontré anexos para «${original}». Prueba con otra palabra clave.`,
      [],
      SUGERENCIAS
    )
  }

  const primeros = resultados
  return respuesta(
    `Encontré ${resultados.length} ${resultados.length === 1 ? 'anexo relacionado' : 'anexos relacionados'}. Abre uno para ver el PDF:`,
    primeros.map((anexo) => anexo.id),
    SUGERENCIAS
  )
}
