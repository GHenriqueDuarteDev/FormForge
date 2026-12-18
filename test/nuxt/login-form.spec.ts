import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import LoginForm from '../../layers/auth/app/components/LoginForm.vue'

describe('LoginForm', () => {
  it('renderiza o título', async () => {
    const wrapper = await mountSuspended(LoginForm)

    expect(wrapper.text()).toContain('Entrar')
  })
})
