import { describe, expect, it } from 'vitest'
import { ListLandingPagesQuerySchema } from '../../../shared/schemas/landing-page.schema'

describe('ListLandingPagesQuerySchema', () => {
  it('aplica defaults de paginação quando a query esta vazia', () => {
    const result = ListLandingPagesQuerySchema.parse({})

    expect(result).toEqual({
      page: 1,
      pageSize: 10,
    })
  })

  it('remove espaços do título', () => {
    const result = ListLandingPagesQuerySchema.parse({
      title: '  Semana da Tecnologia  ',
    })

    expect(result.title).toBe('Semana da Tecnologia')
  })

  it('trata título vazio como ausência de filtro', () => {
    const result = ListLandingPagesQuerySchema.parse({
      title: '   ',
    })

    expect(result.title).toBeUndefined()
  })

  it('rejeita título acima do máximo', () => {
    const result = ListLandingPagesQuerySchema.safeParse({
      title: 'a'.repeat(129),
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(
        'Título da landing page inválido',
      )
    }
  })

  it('liga o filtro de atenção somente com attention=true', () => {
    const enabled = ListLandingPagesQuerySchema.parse({
      attention: 'true',
    })
    const disabled = ListLandingPagesQuerySchema.parse({
      attention: 'false',
    })
    const otherValue = ListLandingPagesQuerySchema.parse({
      attention: 'yes',
    })

    expect(enabled.attention).toBe(true)
    expect(disabled.attention).toBeUndefined()
    expect(otherValue.attention).toBeUndefined()
  })
})
