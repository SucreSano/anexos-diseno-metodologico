import { describe, expect, it } from 'vitest'
import { responderChat } from '../src/utils/chatEngine'
import { ANEXOS } from './fixtures'

const contexto = {
  anexos: ANEXOS,
  favoritos: ['a-3'],
  historial: [{ id: 'a-2', fecha: '2026-01-01T10:00:00.000Z' }],
  categorias: ['Diagnóstico', 'Electricidad', 'Glosario', 'Seguridad']
}

describe('responderChat', () => {
  it('responde a un saludo sin ejecutar búsquedas', () => {
    const respuesta = responderChat('hola', contexto)
    expect(respuesta.texto).toMatch(/asistente local/i)
    expect(respuesta.anexos).toEqual([])
  })

  it('explica qué puede hacer', () => {
    const respuesta = responderChat('¿qué puedes hacer?', contexto)
    expect(respuesta.texto).toMatch(/favoritos|historial|categorías/i)
  })

  it('devuelve anexos al buscar una palabra clave', () => {
    const respuesta = responderChat('bateria', contexto)
    expect(respuesta.anexos).toContain('a-1')
    expect(respuesta.texto).toMatch(/encontré/i)
  })

  it('lista los favoritos guardados', () => {
    const respuesta = responderChat('mis favoritos', contexto)
    expect(respuesta.anexos).toEqual(['a-3'])
  })

  it('lista los documentos del historial', () => {
    const respuesta = responderChat('mi historial', contexto)
    expect(respuesta.anexos).toEqual(['a-2'])
  })

  it('enumera las categorías', () => {
    const respuesta = responderChat('categorías', contexto)
    expect(respuesta.texto).toContain('Diagnóstico')
  })

  it('avisa cuando no hay resultados', () => {
    const respuesta = responderChat('helicoptero', contexto)
    expect(respuesta.anexos).toEqual([])
    expect(respuesta.texto).toMatch(/no encontré/i)
  })

  it('no rompe con un mensaje vacío', () => {
    const respuesta = responderChat('   ', contexto)
    expect(respuesta.texto).toMatch(/palabra clave/i)
  })
})
