import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  findLandingPageBySlug,
  findPublishedLandingPageBySlug,
  insertLandingPage,
} from '../../../server/repositories/landing-pages/landing-page.repository'
import {
  createLandingPage,
  loadPublishedLandingPage,
  unpublishLandingPage,
} from '../../../server/services/landing-pages/landing-page.service'
import { getCachedPublicLandingPage } from '../../../server/services/cache/cache.service'
import { assertLandingPageOwnedByUser } from '../../../server/utils/assert-by-owner'
import { apiFail } from '../../../server/utils/api-response'
import { DEFAULT_THEME_CONFIG } from '../../../shared/constants/theme-config'

vi.mock('../../../server/repositories/landing-pages/landing-page.repository', () => ({
  findLandingPageBySlug: vi.fn(),
  findPublishedLandingPageBySlug: vi.fn(),
  insertLandingPage: vi.fn(),
  markLandingPageUnpublished: vi.fn(),
}))

vi.mock('../../../server/services/cache/cache.service', () => ({
  getCachedPublicLandingPage: vi.fn(),
  invalidateCachedPublicLandingPage: vi.fn(),
}))

vi.mock('../../../server/utils/assert-by-owner', () => ({
  assertLandingPageOwnedByUser: vi.fn(),
}))

vi.mock('../../../server/utils/api-response', () => ({
  apiFail: vi.fn(),
}))

describe('landing pages (landing-page.service)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(apiFail).mockImplementation((status, message) => {
      throw Object.assign(new Error(message), { statusCode: status })
    })
  })

  it('rejeita criação com slug já usado', async () => {
    vi.mocked(findLandingPageBySlug).mockResolvedValue({ id: 'lp_existente' })

    await expect(createLandingPage('user_1', {
      title: 'Semana da Tecnologia',
      slug: 'semana-da-tecnologia',
      description: 'Oficinas e palestras gratuitas.',
      themeConfig: DEFAULT_THEME_CONFIG,
    })).rejects.toMatchObject({ statusCode: 409 })

    expect(insertLandingPage).not.toHaveBeenCalled()
  })

  it('rejeita despublicar uma página que não está publicada', async () => {
    vi.mocked(assertLandingPageOwnedByUser).mockResolvedValue({
      id: 'lp_1',
      title: 'Semana da Tecnologia',
      slug: 'semana-da-tecnologia',
      description: null,
      userId: 'user_1',
      status: 'DRAFT',
      themeConfig: DEFAULT_THEME_CONFIG,
      activeSnapshotId: null,
      totalViews: 0,
      updatedAt: new Date(),
    })

    await expect(unpublishLandingPage('user_1', 'lp_1')).rejects.toMatchObject({ statusCode: 400 })
  })

  it('retorna 404 quando a página pública não existe', async () => {
    vi.mocked(getCachedPublicLandingPage).mockResolvedValue(null)
    vi.mocked(findPublishedLandingPageBySlug).mockResolvedValue(null)

    await expect(loadPublishedLandingPage('pagina-inexistente')).rejects.toMatchObject({ statusCode: 404 })
  })
})
