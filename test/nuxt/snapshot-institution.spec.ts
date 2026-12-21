import { beforeEach, describe, expect, it, vi } from 'vitest'

import { insertSnapshot } from '~~/server/repositories/snapshots/snapshots.repository'
import { createSnapshot } from '../../server/services/snapshots/snapshots.service'

vi.mock('~~/server/repositories/snapshots/snapshots.repository', () => ({
  countSnapshotsByLandingPageId: vi.fn().mockResolvedValue(0),
  findAllSnapshotsByLandingPageId: vi.fn(),
  insertSnapshot: vi.fn().mockResolvedValue('snapshot-1'),
}))

const landingPage = {
  id: 'page-1',
  slug: 'semana-da-tecnologia',
  title: 'Semana da Tecnologia',
  description: null,
  themeConfig: {},
}

describe('instituição no snapshot', () => {
  beforeEach(() => {
    vi.mocked(insertSnapshot).mockClear()
  })

  it('grava a instituição do dono no payload congelado', async () => {
    await createSnapshot({
      landingPageId: 'page-1',
      landingPage,
      offers: [],
      institution: {
        name: 'UniForma',
        url: 'https://uniforma.example.com',
      },
    })

    expect(insertSnapshot).toHaveBeenCalledWith(expect.objectContaining({
      frozenPayload: expect.objectContaining({
        institution: {
          name: 'UniForma',
          url: 'https://uniforma.example.com',
        },
      }),
    }))
  })

  it('grava instituição nula quando ela não é informada', async () => {
    await createSnapshot({
      landingPageId: 'page-1',
      landingPage,
      offers: [],
    })

    expect(insertSnapshot).toHaveBeenCalledWith(expect.objectContaining({
      frozenPayload: expect.objectContaining({
        institution: null,
      }),
    }))
  })
})
