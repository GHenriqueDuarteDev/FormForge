import { CreateSubmissionBodySchema } from '~~/shared/schemas/submissions.schema'
import { createSubmission } from '~~/server/services/submissions/submissions.service'
import { hashClientIp } from '~~/server/services/rate-limit/rate-limit'
import { apiOk } from '~~/server/utils/api-response'

export default defineEventHandler(async (event) => {
  const data = await readValidatedBody(event, CreateSubmissionBodySchema.parse)
  const userAgent = getRequestHeader(event, 'user-agent')?.slice(0, 255) ?? null

  const result = await createSubmission(data, {
    ipHash: hashClientIp(event),
    userAgent,
  })

  return apiOk(result)
})
