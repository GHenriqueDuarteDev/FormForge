import { z } from 'zod'
import { PaginationQuerySchema } from './pagination.schema'

const OfferIdQuerySchema = z
  .string({ message: 'Informe o ID da oferta' })
  .trim()
  .min(1, { message: 'Informe o ID da oferta' })
  .max(128, { message: 'ID da oferta inválido' })

export const ListSubmissionsQuerySchema = PaginationQuerySchema.extend({
  offerId: OfferIdQuerySchema.optional(),
})

export type ListSubmissionsQuery = z.infer<typeof ListSubmissionsQuerySchema>

export const ExportSubmissionsQuerySchema = z.object({
  offerId: OfferIdQuerySchema,
  format: z
    .enum(['csv', 'txt'], { message: 'Informe csv ou txt' })
    .default('csv'),
})

export type ExportSubmissionsQuery = z.infer<typeof ExportSubmissionsQuerySchema>
