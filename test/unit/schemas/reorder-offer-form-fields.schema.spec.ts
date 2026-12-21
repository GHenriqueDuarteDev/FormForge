import { describe, expect, it } from 'vitest'
import { ReorderOfferFormFieldsBodySchema } from '../../../shared/schemas/offers.schema'

describe('ReorderOfferFormFieldsBodySchema', () => {
  it('aceita lista ordenada de fieldIds', () => {
    const result = ReorderOfferFormFieldsBodySchema.parse({
      fieldIds: ['f_a', 'f_b', 'f_c'],
    })

    expect(result.fieldIds).toEqual(['f_a', 'f_b', 'f_c'])
  })

  it('aceita lista vazia', () => {
    const result = ReorderOfferFormFieldsBodySchema.parse({
      fieldIds: [],
    })

    expect(result.fieldIds).toEqual([])
  })

  it('rejeita IDs duplicados', () => {
    expect(() =>
      ReorderOfferFormFieldsBodySchema.parse({
        fieldIds: ['f_a', 'f_b', 'f_a'],
      }),
    ).toThrow()
  })

  it('rejeita ID vazio', () => {
    expect(() =>
      ReorderOfferFormFieldsBodySchema.parse({
        fieldIds: ['f_a', ''],
      }),
    ).toThrow()
  })
})
