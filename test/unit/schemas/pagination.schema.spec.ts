import { describe, expect, it } from 'vitest'
import { PaginationQuerySchema } from '../../../shared/schemas/pagination.schema'
import {
  buildPaginationMeta,
  toOffset,
} from '../../../server/utils/pagination'

describe('PaginationQuerySchema', () => {
  it('aplica defaults quando a query esta vazia', () => {
    const result = PaginationQuerySchema.parse({})

    expect(result).toEqual({
      page: 1,
      pageSize: 10,
    })
  })

  it('faz coerce de page e pageSize a partir de strings', () => {
    const result = PaginationQuerySchema.parse({
      page: '2',
      pageSize: '20',
    })

    expect(result).toEqual({
      page: 2,
      pageSize: 20,
    })
  })

  it('rejeita pageSize acima do maximo', () => {
    const result = PaginationQuerySchema.safeParse({
      pageSize: 51,
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(
        'Informe no máximo 50 itens por página',
      )
    }
  })
})

describe('pagination helpers', () => {
  it('calcula offset a partir da pagina', () => {
    expect(toOffset(1, 10)).toBe(0)
    expect(toOffset(3, 10)).toBe(20)
  })

  it('monta meta com totalPages', () => {
    expect(buildPaginationMeta(2, 10, 25)).toEqual({
      page: 2,
      pageSize: 10,
      total: 25,
      totalPages: 3,
    })
  })
})
