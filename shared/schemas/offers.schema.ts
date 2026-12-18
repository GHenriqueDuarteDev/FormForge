import { z } from 'zod'
import { DynamicFormFieldSchema } from './form-fields.schema'

export const OfferIdParamSchema = z.object({
  offerId: z
    .string({ message: 'Informe o ID da oferta' })
    .trim()
    .min(1, { message: 'Informe o ID da oferta' })
    .max(128, { message: 'ID da oferta inválido' }),
})

export type OfferIdParam = z.infer<typeof OfferIdParamSchema>

export const LandingPageOfferParamsSchema = z.object({
  id: z
    .string({ message: 'Informe o ID da landing page' })
    .trim()
    .min(1, { message: 'Informe o ID da landing page' })
    .max(128, { message: 'ID da landing page inválido' }),
  offerId: z
    .string({ message: 'Informe o ID da oferta' })
    .trim()
    .min(1, { message: 'Informe o ID da oferta' })
    .max(128, { message: 'ID da oferta inválido' }),
})

export type LandingPageOfferParams = z.infer<typeof LandingPageOfferParamsSchema>

const OfferTitleSchema = z
  .string({ message: 'Informe o título da oferta' })
  .trim()
  .min(1, { message: 'Informe o título da oferta' })
  .max(255, { message: 'Título da oferta inválido' })

const OfferSummarySchema = z
  .string({ message: 'Informe o resumo da oferta' })
  .trim()
  .max(2000, { message: 'Resumo da oferta inválido' })
  .nullable()

const OfferLocationOrFormatSchema = z
  .string({ message: 'Informe o local ou formato da oferta' })
  .trim()
  .max(255, { message: 'Local ou formato da oferta inválido' })
  .nullable()

const OfferMaxSlotsSchema = z
  .number({ message: 'Informe o número máximo de vagas da oferta' })
  .int({ message: 'O número máximo de vagas deve ser um número inteiro' })
  .positive({ message: 'O número máximo de vagas deve ser maior que zero' })
  .nullable()

export const CreateOfferBodySchema = z.object({
  title: OfferTitleSchema,
  summary: OfferSummarySchema.optional(),
  locationOrFormat: OfferLocationOrFormatSchema.optional(),
  maxSlots: OfferMaxSlotsSchema.optional(),
  formFieldsSchema: z
    .array(DynamicFormFieldSchema)
    .optional()
    .default([]),
})

export type CreateOfferBody = z.infer<typeof CreateOfferBodySchema>

export const UpdateOfferBodySchema = z
  .object({
    title: OfferTitleSchema.optional(),
    summary: OfferSummarySchema.optional(),
    locationOrFormat: OfferLocationOrFormatSchema.optional(),
    maxSlots: OfferMaxSlotsSchema.optional(),
    formFieldsSchema: z.array(DynamicFormFieldSchema).optional(),
  })
  .refine(data => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo para atualizar',
  })

export type UpdateOfferBody = z.infer<typeof UpdateOfferBodySchema>

const FieldIdSchema = z
  .string({ message: 'Informe o ID do campo' })
  .trim()
  .min(1, { message: 'Informe o ID do campo' })
  .max(128, { message: 'ID do campo inválido' })

export const ReorderOfferFormFieldsBodySchema = z.object({
  fieldIds: z
    .array(FieldIdSchema, { message: 'Informe a lista de IDs dos campos' })
    .refine(ids => new Set(ids).size === ids.length, {
      message: 'A lista de IDs dos campos não pode conter duplicatas',
    }),
})

export type ReorderOfferFormFieldsBody = z.infer<typeof ReorderOfferFormFieldsBodySchema>
