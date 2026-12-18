import type { CreateSubmissionBody } from '~~/shared/schemas/submissions.schema'
import type { CreateSubmissionResponse } from '~~/shared/types/submissions'
import { buildDynamicZodSchema } from '~~/shared/schemas/dynamic-form.builder'
import { loadPublishedLandingPage } from '~~/server/services/landing-pages/landing-page.service'
import {
  countSubmissionsByLandingPageIdAndOfferId,
  insertSubmission,
} from '~~/server/repositories/submissions/submissions.repository'
import { apiFail } from '~~/server/utils/api-response'

export async function createSubmission(
  data: CreateSubmissionBody,
  meta: { ipHash: string, userAgent: string | null },
): Promise<CreateSubmissionResponse> {
  const published = await loadPublishedLandingPage(data.slug)

  if (data.snapshotId !== published.snapshotId) {
    apiFail(409, 'A página foi atualizada. Recarregue e tente novamente.')
  }

  const offer = published.payload.offers.find(
    item => item.id === data.offerId,
  )

  if (!offer) {
    apiFail(404, 'Oferta não encontrada')
  }

  const parsed = buildDynamicZodSchema(offer.formFieldsSchema).safeParse(
    data.answers,
  )

  if (!parsed.success) {
    apiFail(400, parsed.error.issues[0]?.message ?? 'Respostas inválidas')
  }

  if (offer.maxSlots !== null) {
    const total = await countSubmissionsByLandingPageIdAndOfferId(
      published.payload.id,
      offer.id,
    )

    if (total >= offer.maxSlots) {
      apiFail(409, 'As vagas desta oferta se esgotaram')
    }
  }

  const submissionId = await insertSubmission({
    landingPageId: published.payload.id,
    snapshotId: published.snapshotId,
    offerId: offer.id,
    ipHash: meta.ipHash,
    userAgent: meta.userAgent,
    answersData: parsed.data,
  })

  if (!submissionId) {
    apiFail(500, 'Não foi possível criar a submissão')
  }

  return { submissionId }
}
