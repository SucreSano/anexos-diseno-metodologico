import { describe, expect, it } from 'vitest'
import { normalizar, palabrasClave, puntuarAnexo, filtrarAnexos, ordenarAnexos } from '../src/utils/search'
import { ANEXOS } from './fixtures'

describe('normalizar', () => {
  it('elimina tildes, signos y espacios repetidos', () => {
    expect(normalizar('  Diagnóstico   ELÉCTRICO!! ')).toBe('diagnostico electrico')
  })

  it('convierte valores vacíos en cadena vacía', () => {
    expect(normalizar(null)).toBe('')
    expect(normalizar(undefined)).toBe('')
  })
})

describe('palabrasClave', () => {
  it('descarta palabras de una letra y duplicados', () => {
    expect(palabrasClave('a bateria batería BATERIA')).toEqual(['bateria'])
  })
})

describe('puntuarAnexo', () => {
  it('da más peso a las coincidencias del título', () => {
    const enTitulo = puntuarAnexo(ANEXOS[0], ['electricos'], 'electricos')
    const enDescripcion = puntuarAnexo(ANEXOS[1], ['sensores'], 'sensores')
    expect(enTitulo).toBeGreaterThan(enDescripcion)
  })

  it('devuelve 0 cuando algún término no aparece', () => {
    expect(puntuarAnexo(ANEXOS[0], ['bateria', 'inexistente'], 'bateria inexistente')).toBe(0)
  })
})

describe('filtrarAnexos', () => {
  it('busca sin distinguir tildes ni mayúsculas', () => {
    const resultado = filtrarAnexos(ANEXOS, { consulta: 'ELECTRICO' })
    expect(resultado.map((anexo) => anexo.id)).toContain('a-1')
  })

  it('filtra por categoría', () => {
    const resultado = filtrarAnexos(ANEXOS, { categoria: 'Seguridad' })
    expect(resultado).toHaveLength(1)
    expect(resultado[0].id).toBe('a-3')
  })

  it('filtra por año', () => {
    const resultado = filtrarAnexos(ANEXOS, { anio: '2024' })
    expect(resultado.map((anexo) => anexo.id).sort()).toEqual(['a-2', 'a-3'])
  })

  it('combina búsqueda, categoría y año', () => {
    const resultado = filtrarAnexos(ANEXOS, {
      consulta: 'sensores',
      categoria: 'Diagnóstico',
      anio: '2024'
    })
    expect(resultado.map((anexo) => anexo.id)).toEqual(['a-2'])
  })

  it('ordena por título y por año', () => {
    const alfabetico = filtrarAnexos(ANEXOS, { orden: 'titulo-asc' })
    expect(alfabetico[0].titulo).toBe('Diagnóstico con escáner OBD-II')

    const recientes = filtrarAnexos(ANEXOS, { orden: 'anio-desc' })
    expect(recientes[0].anio).toBe(2026)
  })

  it('devuelve una lista vacía cuando no hay coincidencias', () => {
    expect(filtrarAnexos(ANEXOS, { consulta: 'helicoptero' })).toEqual([])
  })
})

describe('ordenarAnexos', () => {
  it('no muta la lista original', () => {
    const copia = [...ANEXOS]
    ordenarAnexos(ANEXOS, 'titulo-desc')
    expect(ANEXOS).toEqual(copia)
  })
})
