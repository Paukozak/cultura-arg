import { describe, expect, it } from 'vitest'
import { correos, enlaceWeb } from './contacto'

describe('correos', () => {
  it('un solo mail pasa tal cual', () => {
    expect(correos('biblio@cenep.org.ar')).toEqual(['biblio@cenep.org.ar'])
  })

  it('separa varios mails juntos, con cualquiera de los separadores', () => {
    expect(correos('a@x.ar; b@y.ar / c@z.ar d@w.ar;')).toEqual([
      'a@x.ar',
      'b@y.ar',
      'c@z.ar',
      'd@w.ar',
    ])
  })

  it('dos mails pegados sin separador no generan un link roto', () => {
    expect(correos('pages@conicet.gov.arpepsi@conicet.gov.ar')).toEqual([])
  })
})

describe('enlaceWeb', () => {
  it('respeta una URL completa y completa el esquema si falta', () => {
    expect(enlaceWeb('http://www.museo.ar/a')).toBe('http://www.museo.ar/a')
    expect(enlaceWeb('www.museo.ar')).toBe('https://www.museo.ar')
    expect(enlaceWeb('museoñandú.com.ar/sala')).toBe(
      'https://museoñandú.com.ar/sala',
    )
  })

  it('toma la primera URL cuando hay varias o texto alrededor', () => {
    expect(enlaceWeb('http://a.ar/x | http://b.ar')).toBe('http://a.ar/x')
    expect(enlaceWeb('www.cpau.org. opción Servicios')).toBe(
      'https://www.cpau.org',
    )
    expect(enlaceWeb('Facebook:https://facebook.com/x')).toBe(
      'https://facebook.com/x',
    )
  })

  it('corrige el "htpp" de la fuente', () => {
    expect(enlaceWeb('htpp://a.ar')).toBe('http://a.ar')
  })

  it('devuelve null si no hay ninguna URL', () => {
    expect(enlaceWeb('Facebook: Galería Urso')).toBeNull()
    expect(enlaceWeb('CentroCulturalNuestraAmerica')).toBeNull()
    expect(enlaceWeb('-')).toBeNull()
    expect(enlaceWeb('fb./Corre como el viento')).toBeNull()
  })

  it('nunca devuelve un esquema que no sea http(s)', () => {
    expect(enlaceWeb('javascript:alert(1)')).toBeNull()
    expect(enlaceWeb('data:text/html,x')).toBeNull()
  })
})
