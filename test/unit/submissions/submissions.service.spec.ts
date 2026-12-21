import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  countSubmissionsByLandingPageIdAndOfferId,
  insertSubmission,
} from '../../../server/repositories/submissions/submissions.repository'
import { loadPublishedLandingPage } from '../../../server/services/landing-pages/landing-page.service'
import { createSubmission } from '../../../server/services/submissions/submissions.service'
import { apiFail } from '../../../server/utils/api-response'

vi.mock('../../../server/services/landing-pages/landing-page.service', () => ({
  loadPublishedLandingPage: vi.fn(),
}))

vi.mock('../../../server/repositories/submissions/submissions.repository', () => ({
  countSubmissionsByLandingPageIdAndOfferId: vi.fn(),
  insertSubmission: vi.fn(),
}))

vi.mock('../../../server/utils/api-response', () => ({
  apiFail: vi.fn(),
}))

const published = {
  snapshotId: 'snapshot_1',
  versionNumber: 1,
  payload: {
    id: 'lp_1',
    slug: 'semana-da-tecnologia',
    title: 'Semana da Tecnologia',
    description: null,
    themeConfig: {},
    offers: [
      {
        id: 'offer_1',
        title: 'Oficina de Vue e Nuxt',
        summary: null,
        locationOrFormat: 'Online',
        maxSlots: 2,
        formFieldsSchema: [
          { id: 'fld_nome', label: 'Nome', type: 'text' as const, required: true, order: 0 },
        ],
        displayOrder: 1,
      },
    ],
  },
}

const submission = {
  slug: 'semana-da-tecnologia',
  offerId: 'offer_1',
  snapshotId: 'snapshot_1',
  answers: { fld_nome: 'Ana Souza' },
}

const meta = { ipHash: 'ip-hash', userAgent: 'vitest' }

describe('inscrição (submissions.service)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(apiFail).mockImplementation((status, message) => {
      throw Object.assign(new Error(message), { statusCode: status })
    })
    vi.mocked(loadPublishedLandingPage).mockResolvedValue(published)
    vi.mocked(countSubmissionsByLandingPageIdAndOfferId).mockResolvedValue(0)
  })

  it('rejeita snapshot desatualizado', async () => {
    await expect(createSubmission({
      ...submission,
      snapshotId: 'snapshot_antigo',
    }, meta)).rejects.toMatchObject({ statusCode: 409 })

    expect(insertSubmission).not.toHaveBeenCalled()
  })

  it('rejeita oferta inexistente', async () => {
    await expect(createSubmission({
      ...submission,
      offerId: 'offer_inexistente',
    }, meta)).rejects.toMatchObject({ statusCode: 404 })

    expect(insertSubmission).not.toHaveBeenCalled()
  })

  it('rejeita oferta com vagas esgotadas', async () => {
    vi.mocked(countSubmissionsByLandingPageIdAndOfferId).mockResolvedValue(2)

    await expect(createSubmission(submission, meta)).rejects.toMatchObject({ statusCode: 409 })

    expect(insertSubmission).not.toHaveBeenCalled()
  })

  it('grava a inscrição com respostas válidas', async () => {
    vi.mocked(insertSubmission).mockResolvedValue('submission_1')

    const result = await createSubmission(submission, meta)

    expect(insertSubmission).toHaveBeenCalledWith({
      landingPageId: 'lp_1',
      snapshotId: 'snapshot_1',
      offerId: 'offer_1',
      ipHash: 'ip-hash',
      userAgent: 'vitest',
      answersData: { fld_nome: 'Ana Souza' },
    })
    expect(result).toEqual({ submissionId: 'submission_1' })
  })
})
