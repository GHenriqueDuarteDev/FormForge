import { describe, expect, it } from 'vitest'
import { buildDynamicZodSchema } from '../../../shared/schemas/dynamic-form.builder'
import type { DynamicFormField } from '../../../shared/types/form-fields'

function field(overrides: Partial<DynamicFormField> & Pick<DynamicFormField, 'id' | 'type'>): DynamicFormField {
  return {
    label: 'Campo',
    required: true,
    order: 0,
    ...overrides,
  }
}

describe('buildDynamicZodSchema', () => {
  it('exige texto preenchido', () => {
    const schema = buildDynamicZodSchema([
      field({ id: 'nome', type: 'text', label: 'Nome' }),
    ])

    expect(schema.safeParse({}).success).toBe(false)
    expect(schema.safeParse({ nome: '   ' }).success).toBe(false)
    expect(schema.parse({ nome: ' Ana ' })).toEqual({ nome: 'Ana' })
  })

  it('valida e-mail e opção de select', () => {
    const schema = buildDynamicZodSchema([
      field({ id: 'email', type: 'email', label: 'E-mail' }),
      field({
        id: 'turno',
        type: 'select',
        label: 'Turno',
        options: ['Manhã', 'Noite'],
      }),
    ])

    expect(schema.safeParse({ email: 'nao-e-email', turno: 'Manhã' }).success).toBe(false)
    expect(schema.safeParse({ email: 'ana@formforge.demo', turno: 'Tarde' }).success).toBe(false)
    expect(schema.parse({
      email: 'ana@formforge.demo',
      turno: 'Manhã',
    })).toEqual({
      email: 'ana@formforge.demo',
      turno: 'Manhã',
    })
  })

  it('aceita checkbox boolean e campo opcional vazio', () => {
    const schema = buildDynamicZodSchema([
      field({ id: 'aceite', type: 'checkbox', label: 'Aceite' }),
      field({ id: 'obs', type: 'textarea', label: 'Obs', required: false }),
    ])

    expect(schema.parse({ aceite: true, obs: '' })).toEqual({
      aceite: true,
      obs: '',
    })
    expect(schema.safeParse({ aceite: 'sim' }).success).toBe(false)
  })

  it('exige CPF e telefone obrigatórios preenchidos', () => {
    const schema = buildDynamicZodSchema([
      field({ id: 'cpf', type: 'cpf', label: 'CPF' }),
      field({ id: 'telefone', type: 'phone', label: 'Telefone' }),
    ])

    expect(schema.safeParse({ cpf: '', telefone: '' }).success).toBe(false)
    expect(schema.parse({
      cpf: '100.200.300-10',
      telefone: '(81) 98000-1000',
    })).toEqual({
      cpf: '100.200.300-10',
      telefone: '(81) 98000-1000',
    })
  })

  it('ignora regex inválida e ainda valida o texto', () => {
    const schema = buildDynamicZodSchema([
      field({
        id: 'nome',
        type: 'text',
        label: 'Nome',
        validation: { regexPattern: '(' },
      }),
    ])

    expect(schema.parse({ nome: 'Ana' })).toEqual({ nome: 'Ana' })
  })
})
