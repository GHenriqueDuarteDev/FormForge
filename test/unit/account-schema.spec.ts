import { describe, expect, it } from 'vitest'

import {
  RegisterBodySchema,
} from '../../shared/schemas/auth.schema'

const registration = {
  name: 'Maria Silva',
  email: 'maria@example.com',
  password: 'senha1234',
  institutionName: 'UniForma',
  institutionUrl: 'https://uniforma.example.com',
}

describe('cadastro de usuário', () => {
  it('aceita cadastro com nome e link da instituição', () => {
    const result = RegisterBodySchema.safeParse(registration)

    expect(result.success).toBe(true)
  })

  it('aceita link da instituição vazio', () => {
    const result = RegisterBodySchema.safeParse({
      ...registration,
      institutionUrl: '',
    })

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.institutionUrl).toBeNull()
    }
  })

  it('exige o nome da instituição', () => {
    const result = RegisterBodySchema.safeParse({
      ...registration,
      institutionName: '   ',
    })

    expect(result.success).toBe(false)
  })

  it('rejeita link da instituição inválido', () => {
    const result = RegisterBodySchema.safeParse({
      ...registration,
      institutionUrl: 'javascript:alert(1)',
    })

    expect(result.success).toBe(false)
  })
})
