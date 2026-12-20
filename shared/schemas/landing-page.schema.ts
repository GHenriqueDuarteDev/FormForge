import { z } from 'zod'

export const LandingPageIdParamSchema = z.object({
  id: z
    .string({ message: 'Informe o ID da landing page' })
    .trim()
    .min(1, { message: 'Informe o ID da landing page' })
    .max(128, { message: 'ID da landing page inválido' }),
})

export type LandingPageIdParam = z.infer<typeof LandingPageIdParamSchema>

export const PublicLandingPageSlugParamSchema = z.object({
  slug: z
    .string({ message: 'Informe o slug da landing page' })
    .trim()
    .min(1, { message: 'Informe o slug da landing page' })
    .max(128, { message: 'Slug da landing page inválido' }),
})

export type PublicLandingPageSlugParam = z.infer<typeof PublicLandingPageSlugParamSchema>

const HexColorSchema = z
  .string({ message: 'Informe uma cor hexadecimal' })
  .regex(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/, {
    message: 'Informe uma cor hexadecimal válida (ex: #FFF ou #FFFFFF)',
  })

export const ThemeConfigSchema = z.object({
  primaryColor: HexColorSchema,
  secondaryColor: HexColorSchema,
  backgroundColor: HexColorSchema,
  textColor: HexColorSchema,
})

export const CreateLandingPageBodySchema = z.object({
  title: z.string({ message: 'Informe o título da landing page' })
    .trim()
    .min(1, { message: 'Informe o título da landing page' })
    .max(128, { message: 'Título da landing page inválido' }),
  slug: z.string({ message: 'Informe o slug da landing page' })
    .trim()
    .min(1, { message: 'Informe o slug da landing page' })
    .max(128, { message: 'Slug da landing page inválido' }),
  description: z
    .string({ message: 'Informe a descrição da landing page' })
    .trim()
    .min(1, { message: 'Informe a descrição da landing page' })
    .max(5000, { message: 'Descrição da landing page inválida' }),
  themeConfig: ThemeConfigSchema,
})

export type CreateLandingPageBody = z.infer<typeof CreateLandingPageBodySchema>

export const UpdateLandingPageBodySchema = CreateLandingPageBodySchema
  .partial()
  .refine(data => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo para atualizar',
  })

export type UpdateLandingPageBody = z.infer<typeof UpdateLandingPageBodySchema>
