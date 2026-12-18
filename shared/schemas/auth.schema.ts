import { z } from 'zod'

export const LoginBodySchema = z.object({
  email: z
    .string({ message: 'Insira um E-mail valido' })
    .email({ message: 'Informe um e-mail válido' }),
  password: z
    .string({ message: 'Insira uma senha valida' })
    .min(8, { message: 'A senha deve ter no mínimo 8 caracteres' }),
})

export type LoginBody = z.infer<typeof LoginBodySchema>
