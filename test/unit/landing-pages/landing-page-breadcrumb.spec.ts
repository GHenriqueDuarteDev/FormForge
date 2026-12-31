import { describe, expect, it } from 'vitest'
import { buildLandingPageBreadcrumb } from '../../../layers/dashboard/app/utils/landing-page-breadcrumb'

describe('buildLandingPageBreadcrumb', () => {
  it('monta a trilha dos detalhes', () => {
    expect(
      buildLandingPageBreadcrumb({
        landingPageId: 'page_1',
        title: 'Semana da Tecnologia',
        section: 'details',
      }),
    ).toEqual([
      { label: 'Landing Pages', to: '/' },
      { label: 'Semana da Tecnologia' },
    ])
  })

  it('monta a trilha do builder com volta para os detalhes', () => {
    expect(
      buildLandingPageBreadcrumb({
        landingPageId: 'page_1',
        title: 'Semana da Tecnologia',
        section: 'builder',
      }),
    ).toEqual([
      { label: 'Landing Pages', to: '/' },
      { label: 'Semana da Tecnologia', to: '/landing-pages/page_1' },
      { label: 'Builder' },
    ])
  })

  it('monta a trilha das análises com volta para os detalhes', () => {
    expect(
      buildLandingPageBreadcrumb({
        landingPageId: 'page_1',
        title: 'Semana da Tecnologia',
        section: 'analytics',
      }),
    ).toEqual([
      { label: 'Landing Pages', to: '/' },
      { label: 'Semana da Tecnologia', to: '/landing-pages/page_1' },
      { label: 'Análises' },
    ])
  })

  it('usa reticências enquanto o título ainda não carregou', () => {
    expect(
      buildLandingPageBreadcrumb({
        landingPageId: 'page_1',
        title: null,
        section: 'details',
      }),
    ).toEqual([
      { label: 'Landing Pages', to: '/' },
      { label: '…' },
    ])
  })

  it('trata título em branco como carregamento', () => {
    expect(
      buildLandingPageBreadcrumb({
        landingPageId: 'page_1',
        title: '   ',
        section: 'builder',
      }),
    ).toEqual([
      { label: 'Landing Pages', to: '/' },
      { label: '…', to: '/landing-pages/page_1' },
      { label: 'Builder' },
    ])
  })
})
