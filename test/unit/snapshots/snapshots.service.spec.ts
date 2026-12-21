import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  countSnapshotsByLandingPageId,
  insertSnapshot,
} from '../../../server/repositories/snapshots/snapshots.repository'
import { createSnapshot } from '../../../server/services/snapshots/snapshots.service'
import { apiFail } from '../../../server/utils/api-response'

vi.mock('../../../server/repositories/snapshots/snapshots.repository', () => ({
  countSnapshotsByLandingPageId: vi.fn(),
  insertSnapshot: vi.fn(),
}))

vi.mock('../../../server/utils/api-response', () => ({
  apiFail: vi.fn(),
}))

const snapshotParams = {
  landingPageId: 'lp_1',
  landingPage: {
    id: 'lp_1',
    slug: 'semana-da-tecnologia',
    title: 'Semana da Tecnologia',
    description: null,
    themeConfig: {},
  },
  offers: [],
}

describe('snapshot (snapshots.service)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(apiFail).mockImplementation((status, message) => {
      throw Object.assign(new Error(message), { statusCode: status })
    })
  })

  it('cria o snapshot com a próxima versão', async () => {
    vi.mocked(countSnapshotsByLandingPageId).mockResolvedValue(2)
    vi.mocked(insertSnapshot).mockResolvedValue('snapshot_3')

    const result = await createSnapshot(snapshotParams)

    expect(insertSnapshot).toHaveBeenCalledWith(expect.objectContaining({
      landingPageId: 'lp_1',
      versionNumber: 3,
    }))
    expect(result).toEqual({ snapshotId: 'snapshot_3' })
  })

  it('rejeita quando a gravação não retorna um id', async () => {
    vi.mocked(countSnapshotsByLandingPageId).mockResolvedValue(0)
    vi.mocked(insertSnapshot).mockResolvedValue(null)

    await expect(createSnapshot(snapshotParams)).rejects.toMatchObject({ statusCode: 500 })
  })
})
