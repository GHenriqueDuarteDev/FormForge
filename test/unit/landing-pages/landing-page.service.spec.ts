import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  countLandingPagesByUser,
  findLandingPageBySlug,
  findLandingPagesByUser,
  findPublishedLandingPageBySlug,
  insertLandingPage,
} from '../../../server/repositories/landing-pages/landing-page.repository'
import {
  createLandingPage,
  listLandingPages,
  loadPublishedLandingPage,
  unpublishLandingPage,
} from '../../../server/services/landing-pages/landing-page.service'
import { getCachedPublicLandingPage } from '../../../server/services/cache/cache.service'
import { assertLandingPageOwnedByUser } from '../../../server/utils/assert-by-owner'
import { apiFail } from '../../../server/utils/api-response'
import { DEFAULT_THEME_CONFIG } from '../../../shared/constants/theme-config'

vi.mock('../../../server/repositories/landing-pages/landing-page.repository', () => ({
  countLandingPagesByUser: vi.fn(),
  findLandingPageBySlug: vi.fn(),
  findLandingPagesByUser: vi.fn(),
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

  it('lista páginas filtrando pelo título e usa o total filtrado', async () => {
    vi.mocked(countLandingPagesByUser).mockResolvedValue(1)
    vi.mocked(findLandingPagesByUser).mockResolvedValue([
      {
        id: 'lp_1',
        title: 'Semana da Tecnologia',
        slug: 'semana-da-tecnologia',
        status: 'PUBLISHED',
        updatedAt: new Date('2026-12-22T15:34:00.000Z'),
      },
    ])

    const result = await listLandingPages('user_1', {
      page: 1,
      pageSize: 10,
      title: 'Semana',
    })

    expect(countLandingPagesByUser).toHaveBeenCalledWith({
      userId: 'user_1',
      title: 'Semana',
      attention: false,
    })
    expect(findLandingPagesByUser).toHaveBeenCalledWith({
      userId: 'user_1',
      title: 'Semana',
      attention: false,
      limit: 10,
      offset: 0,
    })
    expect(result.meta).toEqual({
      page: 1,
      pageSize: 10,
      total: 1,
      totalPages: 1,
    })
    expect(result.items).toEqual([
      {
        id: 'lp_1',
        title: 'Semana da Tecnologia',
        slug: 'semana-da-tecnologia',
        status: 'PUBLISHED',
        updatedAt: '2026-12-22T15:34:00.000Z',
      },
    ])
  })

  it('lista páginas filtrando pelo critério de atenção', async () => {
    vi.mocked(countLandingPagesByUser).mockResolvedValue(2)
    vi.mocked(findLandingPagesByUser).mockResolvedValue([
      {
        id: 'lp_attention',
        title: 'Jornada de Extensão',
        slug: 'jornada-de-extensao',
        status: 'PUBLISHED',
        updatedAt: new Date('2026-12-20T12:00:00.000Z'),
      },
    ])

    const result = await listLandingPages('user_1', {
      page: 1,
      pageSize: 10,
      attention: true,
    })

    expect(countLandingPagesByUser).toHaveBeenCalledWith({
      userId: 'user_1',
      title: undefined,
      attention: true,
    })
    expect(findLandingPagesByUser).toHaveBeenCalledWith({
      userId: 'user_1',
      title: undefined,
      attention: true,
      limit: 10,
      offset: 0,
    })
    expect(result.meta.total).toBe(2)
    expect(result.items[0]?.title).toBe('Jornada de Extensão')
  })

  it('retorna 404 quando a página pública não existe', async () => {
    vi.mocked(getCachedPublicLandingPage).mockResolvedValue(null)
    vi.mocked(findPublishedLandingPageBySlug).mockResolvedValue(null)

    await expect(loadPublishedLandingPage('pagina-inexistente')).rejects.toMatchObject({ statusCode: 404 })
  })
})
