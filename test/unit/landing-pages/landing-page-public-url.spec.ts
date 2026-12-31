import { describe, expect, it } from 'vitest'
import {
  formatLandingPagePublicPath,
  formatLandingPagePublicUrl,
} from '../../../layers/dashboard/app/utils/landing-page-domain'

describe('endereço público da landing page', () => {
  it('monta o caminho /p/slug', () => {
    expect(formatLandingPagePublicPath('semana-da-tecnologia')).toBe(
      '/p/semana-da-tecnologia',
    )
  })

  it('monta a URL absoluta com o appUrl', () => {
    expect(
      formatLandingPagePublicUrl(
        'semana-da-tecnologia',
        'http://localhost:3000',
      ),
    ).toBe('http://localhost:3000/p/semana-da-tecnologia')
  })

  it('remove a barra final do appUrl', () => {
    expect(
      formatLandingPagePublicUrl(
        'semana-da-tecnologia',
        'http://localhost:3000/',
      ),
    ).toBe('http://localhost:3000/p/semana-da-tecnologia')
  })
})
