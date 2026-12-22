import { describe, expect, it } from 'vitest'

import { buildAccountAnalytics } from '../../../server/services/analytics/account-analytics.service'

describe('resumo agregado da conta', () => {
  it('retorna zeros quando a conta não tem landing pages', () => {
    expect(buildAccountAnalytics({
      landingPages: [],
      offers: [],
      submissions: [],
    })).toEqual({
      submissions: { total: 0, last7Days: 0 },
      views: { publishedPages: 0, conversionRate: 0 },
      landingPages: {
        total: 0,
        published: 0,
        draft: 0,
        unpublished: 0,
        publishedWithViewsAndNoSubmissions: 0,
      },
      slots: {
        capacity: 0,
        occupied: 0,
        remaining: 0,
        fullOffers: 0,
      },
    })
  })

  it('agrega status, inscrições, conversão das publicadas, vagas e páginas sem inscrições', () => {
    const result = buildAccountAnalytics({
      landingPages: [
        { id: 'lp_published', status: 'PUBLISHED', totalViews: 100 },
        { id: 'lp_attention', status: 'PUBLISHED', totalViews: 40 },
        { id: 'lp_draft', status: 'DRAFT', totalViews: 10 },
        { id: 'lp_unpublished', status: 'UNPUBLISHED', totalViews: 20 },
      ],
      offers: [
        { id: 'offer_open', landingPageId: 'lp_published', maxSlots: 10 },
        { id: 'offer_full', landingPageId: 'lp_published', maxSlots: 2 },
        { id: 'offer_unlimited', landingPageId: 'lp_published', maxSlots: null },
      ],
      submissions: [
        { landingPageId: 'lp_published', offerId: 'offer_open', total: 4, recent: 2 },
        { landingPageId: 'lp_published', offerId: 'offer_full', total: 2, recent: 1 },
        { landingPageId: 'lp_published', offerId: 'offer_unlimited', total: 3, recent: 0 },
        { landingPageId: 'lp_draft', offerId: 'offer_old', total: 1, recent: 1 },
      ],
    })

    expect(result.submissions).toEqual({ total: 10, last7Days: 4 })
    expect(result.views).toEqual({
      publishedPages: 140,
      conversionRate: (9 / 140) * 100,
    })
    expect(result.landingPages).toEqual({
      total: 4,
      published: 2,
      draft: 1,
      unpublished: 1,
      publishedWithViewsAndNoSubmissions: 1,
    })
    expect(result.slots).toEqual({
      capacity: 12,
      occupied: 6,
      remaining: 6,
      fullOffers: 1,
    })
  })
})
