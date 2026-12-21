import { describe, expect, it } from 'vitest'
import type { DynamicFormField } from '../../../shared/types/form-fields'
import { rewriteFormFieldsOrder } from '../../../server/services/offers/reorder-form-fields'

function field(partial: Pick<DynamicFormField, 'id' | 'order'>): DynamicFormField {
  return {
    id: partial.id,
    label: `Campo ${partial.id}`,
    type: 'text',
    required: false,
    order: partial.order,
  }
}

describe('rewriteFormFieldsOrder', () => {
  const fields = [
    field({ id: 'f_a', order: 0 }),
    field({ id: 'f_b', order: 1 }),
    field({ id: 'f_c', order: 2 }),
  ]

  it('reordena campos e reescreve order pelo índice', () => {
    const result = rewriteFormFieldsOrder(fields, ['f_c', 'f_a', 'f_b'])

    expect(result).toEqual([
      { ...fields[2], order: 0 },
      { ...fields[0], order: 1 },
      { ...fields[1], order: 2 },
    ])
  })

  it('aceita permutação idêntica', () => {
    const result = rewriteFormFieldsOrder(fields, ['f_a', 'f_b', 'f_c'])

    expect(result?.map(item => item.id)).toEqual(['f_a', 'f_b', 'f_c'])
    expect(result?.map(item => item.order)).toEqual([0, 1, 2])
  })

  it('retorna null quando falta um ID', () => {
    expect(rewriteFormFieldsOrder(fields, ['f_a', 'f_b'])).toBeNull()
  })

  it('retorna null quando há ID desconhecido', () => {
    expect(rewriteFormFieldsOrder(fields, ['f_a', 'f_b', 'f_x'])).toBeNull()
  })

  it('retorna null quando há ID extra', () => {
    expect(rewriteFormFieldsOrder(fields, ['f_a', 'f_b', 'f_c', 'f_d'])).toBeNull()
  })

  it('aceita offer sem campos com lista vazia', () => {
    expect(rewriteFormFieldsOrder([], [])).toEqual([])
  })
})
