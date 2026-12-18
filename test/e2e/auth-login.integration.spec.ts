import { $fetch, setup } from '@nuxt/test-utils/e2e'
import { describe, expect, it } from 'vitest'

describe('POST /api/auth/login', async () => {
  await setup({
    server: true,
  })

  it('rejeita body invalido com status 400', async () => {
    try {
      await $fetch('/api/auth/login', {
        method: 'POST',
        body: {
          email: 'not-valid-email',
          password: 'curta',
        },
      })

      expect.unreachable('deve falhar.')
    }
    catch (error: unknown) {
      const err = error as { statusCode?: number, status?: number }
      expect(err.statusCode ?? err.status).toBe(400)
    }
  })

  it('rejeita body com credenciais invalidas com status 401', async () => {
    try {
      await $fetch('/api/auth/login', {
        method: 'POST',
        body: {
          email: 'not-valid@example.com',
          password: 'not-valid-password',
        },
      })

      expect.unreachable('deve falhar.')
    }
    catch (error: unknown) {
      const err = error as { statusCode?: number, status?: number }
      expect(err.statusCode ?? err.status).toBe(401)
    }
  })
})
