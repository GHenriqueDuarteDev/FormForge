import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'

import LandingPagePublicView from '../../layers/public-viewer/app/components/LandingPagePublicView.vue'

const baseProps = {
  title: 'Semana da Tecnologia',
  description: null,
  themeConfig: {},
  offers: [],
}

describe('instituição na landing page pública', () => {
  it('mostra o nome da instituição como link quando existe URL', async () => {
    const wrapper = await mountSuspended(LandingPagePublicView, {
      props: {
        ...baseProps,
        institution: {
          name: 'UniForma',
          url: 'https://uniforma.example.com',
        },
      },
    })

    const link = wrapper.get('header a')

    expect(link.text()).toBe('UniForma')
    expect(link.attributes('href')).toBe('https://uniforma.example.com')
    expect(link.attributes('target')).toBe('_blank')
    expect(link.attributes('rel')).toBe('noopener noreferrer')
  })

  it('mostra o nome sem link quando a URL não foi informada', async () => {
    const wrapper = await mountSuspended(LandingPagePublicView, {
      props: {
        ...baseProps,
        institution: {
          name: 'UniForma',
          url: null,
        },
      },
    })

    expect(wrapper.get('header').text()).toContain('UniForma')
    expect(wrapper.find('header a').exists()).toBe(false)
  })

  it('mantém o header sem instituição em snapshots antigos', async () => {
    const wrapper = await mountSuspended(LandingPagePublicView, {
      props: baseProps,
    })

    expect(wrapper.get('header').text()).toContain('Semana da Tecnologia')
    expect(wrapper.text()).not.toContain('UniForma')
    expect(wrapper.find('header a').exists()).toBe(false)
  })
})
