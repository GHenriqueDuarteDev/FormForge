import { z } from 'zod'

export const LandingPageIdParamSchema = z.object({
  id: z
    .string({ message: 'Informe o ID da landing page' })
    .trim()
    .min(1, { message: 'Informe o ID da landing page' })
    .max(128, { message: 'ID da landing page inválido' }),
})

export type LandingPageIdParam = z.infer<typeof LandingPageIdParamSchema>
