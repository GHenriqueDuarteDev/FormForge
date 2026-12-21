import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  createUser,
  findUserByEmail,
} from '../../../server/repositories/auth/user.repository'
import { register } from '../../../server/services/auth/auth.service'
import { hashPassword } from '../../../server/services/auth/password'
import { apiFail } from '../../../server/utils/api-response'

vi.mock('../../../server/repositories/auth/user.repository', () => ({
  createUser: vi.fn(),
  findUserByEmail: vi.fn(),
  findUserById: vi.fn(),
  updateUser: vi.fn(),
}))

vi.mock('../../../server/services/auth/password', () => ({
  hashPassword: vi.fn(),
  verifyPassword: vi.fn(),
}))

vi.mock('../../../server/utils/api-response', () => ({
  apiFail: vi.fn(),
}))

describe('cadastro (auth.service)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(apiFail).mockImplementation((status, message) => {
      throw Object.assign(new Error(message), { statusCode: status })
    })
  })

  it('rejeita e-mail já cadastrado', async () => {
    vi.mocked(findUserByEmail).mockResolvedValue({
      id: '1',
      name: 'Admin',
      email: 'admin@formforge.demo',
      passwordHash: 'hash',
      institutionName: 'UniForma',
      institutionUrl: null,
      createdAt: new Date(),
    })

    await expect(register({
      name: 'Outra pessoa',
      email: 'admin@formforge.demo',
      password: 'senha1234',
      institutionName: 'UniForma',
      institutionUrl: null,
    })).rejects.toMatchObject({ statusCode: 409 })

    expect(createUser).not.toHaveBeenCalled()
  })

  it('cria o usuário com a instituição informada', async () => {
    vi.mocked(findUserByEmail).mockResolvedValue(null)
    vi.mocked(hashPassword).mockResolvedValue('hashed')
    vi.mocked(createUser).mockResolvedValue({
      id: '2',
      name: 'Maria Silva',
      email: 'maria@example.com',
      passwordHash: 'hashed',
      institutionName: 'UniForma',
      institutionUrl: 'https://uniforma.example.com',
      createdAt: new Date(),
    })

    const user = await register({
      name: 'Maria Silva',
      email: 'maria@example.com',
      password: 'senha1234',
      institutionName: 'UniForma',
      institutionUrl: 'https://uniforma.example.com',
    })

    expect(createUser).toHaveBeenCalledWith({
      name: 'Maria Silva',
      email: 'maria@example.com',
      passwordHash: 'hashed',
      institutionName: 'UniForma',
      institutionUrl: 'https://uniforma.example.com',
    })
    expect(user.institutionName).toBe('UniForma')
    expect(user).not.toHaveProperty('passwordHash')
  })
})
