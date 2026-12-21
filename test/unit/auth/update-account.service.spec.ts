import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  findUserById,
  updateUser,
} from '../../../server/repositories/auth/user.repository'
import { updateAccount } from '../../../server/services/auth/auth.service'
import { verifyPassword } from '../../../server/services/auth/password'
import { apiFail } from '../../../server/utils/api-response'

vi.mock('../../../server/repositories/auth/user.repository', () => ({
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

const user = {
  id: 'user_1',
  name: 'Maria Silva',
  email: 'maria@example.com',
  passwordHash: 'hash',
  institutionName: 'UniForma',
  institutionUrl: null,
  createdAt: new Date(),
}

describe('edição da conta (auth.service)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(apiFail).mockImplementation((status, message) => {
      throw Object.assign(new Error(message), { statusCode: status })
    })
    vi.mocked(findUserById).mockResolvedValue(user)
  })

  it('rejeita troca de senha quando a senha atual está incorreta', async () => {
    vi.mocked(verifyPassword).mockResolvedValue(false)

    await expect(updateAccount('user_1', {
      name: 'Maria Silva',
      institutionName: 'UniForma',
      institutionUrl: null,
      currentPassword: 'errada123',
      newPassword: 'novaSenha123',
    })).rejects.toMatchObject({ statusCode: 400 })

    expect(updateUser).not.toHaveBeenCalled()
  })

  it('atualiza nome e instituição sem trocar a senha', async () => {
    vi.mocked(updateUser).mockResolvedValue({
      ...user,
      name: 'Maria Souza',
      institutionName: 'Instituto Forma',
    })

    const result = await updateAccount('user_1', {
      name: 'Maria Souza',
      institutionName: 'Instituto Forma',
      institutionUrl: null,
    })

    expect(updateUser).toHaveBeenCalledWith('user_1', {
      name: 'Maria Souza',
      institutionName: 'Instituto Forma',
      institutionUrl: null,
      passwordHash: undefined,
    })
    expect(result.name).toBe('Maria Souza')
    expect(result.institutionName).toBe('Instituto Forma')
    expect(result).not.toHaveProperty('passwordHash')
  })
})
