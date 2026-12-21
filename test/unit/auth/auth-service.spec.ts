import { beforeEach, describe, expect, it, vi } from 'vitest'

import { findUserByEmail } from '../../../server/repositories/auth/user.repository'
import { verifyPassword } from '../../../server/services/auth/password'
import { login } from '../../../server/services/auth/auth.service'
import { apiFail } from '../../../server/utils/api-response'

vi.mock('../../../server/repositories/auth/user.repository', () => ({
  findUserByEmail: vi.fn(),
}))

vi.mock('../../../server/services/auth/password', () => ({
  verifyPassword: vi.fn(),
}))

vi.mock('../../../server/utils/api-response', () => ({
  apiFail: vi.fn(),
}))

describe('login (auth.service)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('falha quando o usuário não existe', async () => {
    vi.mocked(findUserByEmail).mockResolvedValue(null)
    vi.mocked(apiFail).mockImplementation((status, message) => {
      throw Object.assign(new Error(message), { statusCode: status })
    })

    await expect(
      login({ email: 'x@formforge.demo', password: 'senha1234' }),
    ).rejects.toMatchObject({ statusCode: 401 })
  })

  it('falha quando a senha está errada', async () => {
    vi.mocked(findUserByEmail).mockResolvedValue({
      id: '1',
      name: 'Admin',
      email: 'admin@formforge.demo',
      passwordHash: 'hash',
      createdAt: new Date(),
    } as never)
    vi.mocked(verifyPassword).mockResolvedValue(false)
    vi.mocked(apiFail).mockImplementation((status, message) => {
      throw Object.assign(new Error(message), { statusCode: status })
    })

    await expect(
      login({ email: 'admin@formforge.demo', password: 'errada123' }),
    ).rejects.toMatchObject({ statusCode: 401 })
  })

  it('retorna o usuário sem a senha quando as credenciais estão corretas', async () => {
    vi.mocked(findUserByEmail).mockResolvedValue({
      id: '1',
      name: 'Admin',
      email: 'admin@formforge.demo',
      passwordHash: 'hash',
      institutionName: 'UniForma',
      institutionUrl: null,
      createdAt: new Date(),
    })
    vi.mocked(verifyPassword).mockResolvedValue(true)

    const user = await login({ email: 'admin@formforge.demo', password: 'senha123' })

    expect(user.email).toBe('admin@formforge.demo')
    expect(user).not.toHaveProperty('passwordHash')
  })
})
