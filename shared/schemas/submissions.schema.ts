import { z } from 'zod'

const SubmissionIdSchema = (message: string) => z
  .string({ message })
  .trim()
  .min(1, { message })
  .max(128, { message })

export const CreateSubmissionBodySchema = z.object({
  slug: SubmissionIdSchema('Informe o slug da landing page'),
  offerId: SubmissionIdSchema('Informe a oferta'),
  snapshotId: SubmissionIdSchema('Informe a versão publicada'),
  answers: z.record(z.union([z.string(), z.boolean()])),
})

export type CreateSubmissionBody = z.infer<typeof CreateSubmissionBodySchema>
