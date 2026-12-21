import { describe, expect, it } from 'vitest'
import { LoginBodySchema } from '../../../shared/schemas/auth.schema'

describe('LoginBodySchema', () => {
  it('aceita e-mail e senha válidos', () => {
    const result = LoginBodySchema.parse({
      email: 'admin@formforge.demo',
      password: 'senha123',
    })

    expect(result.email).toBe('admin@formforge.demo')
    expect(result.password).toBe('senha123')
  })

  it('rejeita e-mail inválido', () => {
    expect(() =>
      LoginBodySchema.parse({
        email: 'nao-e-email',
        password: 'senha123',
      }),
    ).toThrow()
  })

  it('rejeita senha com menos de 8 caracteres', () => {
    expect(() =>
      LoginBodySchema.parse({
        email: 'admin@formforge.demo',
        password: 'curta',
      }),
    ).toThrow()
  })
})
