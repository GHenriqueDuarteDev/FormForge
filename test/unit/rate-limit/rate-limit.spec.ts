import { beforeEach, describe, expect, it, vi } from 'vitest'

import { assertEnrollRateLimit } from '../../../server/services/rate-limit/rate-limit'
import { apiFail } from '../../../server/utils/api-response'

vi.mock('../../../server/utils/api-response', () => ({
  apiFail: vi.fn(),
}))

const storage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
}

describe('rate limit de inscrição', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal('useStorage', () => storage)
    vi.mocked(apiFail).mockImplementation((status, message) => {
      throw Object.assign(new Error(message), { statusCode: status })
    })
  })

  it('aceita a tentativa e aumenta o contador quando há menos de 5 tentativas', async () => {
    storage.getItem.mockResolvedValue(2)

    await assertEnrollRateLimit('ip-hash')

    expect(storage.setItem).toHaveBeenCalledWith(
      expect.stringContaining('ip-hash'),
      3,
      { ttl: 60 },
    )
  })

  it('rejeita a 6ª tentativa na mesma janela', async () => {
    storage.getItem.mockResolvedValue(5)

    await expect(assertEnrollRateLimit('ip-hash')).rejects.toMatchObject({ statusCode: 429 })

    expect(storage.setItem).not.toHaveBeenCalled()
  })
})
