import { createPage, setup } from '@nuxt/test-utils/e2e'
import { describe, expect, it } from 'vitest'

describe('página de login', async () => {
  await setup({
    browser: true,
    browserOptions: {
      type: 'chromium',
    },
  })

  it('mostra o formulario de login', async () => {
    const page = await createPage('/login')

    expect(await page.getByRole('heading', { name: 'Entrar' }).isVisible()).toBe(true)
    expect(await page.getByLabel(/e-mail/i).isVisible()).toBe(true)
    expect(await page.getByLabel('Senha', { exact: true }).isVisible()).toBe(true)
  })
})
