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

const userNameSchema = z
  .string({ message: 'Informe seu nome' })
  .trim()
  .min(1, { message: 'Informe seu nome' })
  .max(255, { message: 'O nome deve ter no máximo 255 caracteres' })

const institutionNameSchema = z
  .string({ message: 'Informe o nome da instituição' })
  .trim()
  .min(1, { message: 'Informe o nome da instituição' })
  .max(255, { message: 'O nome da instituição deve ter no máximo 255 caracteres' })

const institutionUrlSchema = z.preprocess(
  value => (typeof value === 'string' && value.trim() === '' ? null : value),
  z
    .string()
    .trim()
    .max(2048, { message: 'O link da instituição deve ter no máximo 2048 caracteres' })
    .url({ message: 'Informe um link válido para a instituição' })
    .refine(value => /^https?:\/\//i.test(value), {
      message: 'O link da instituição deve começar com http:// ou https://',
    })
    .nullable()
    .optional(),
)

const passwordSchema = z
  .string({ message: 'Insira uma senha valida' })
  .min(8, { message: 'A senha deve ter no mínimo 8 caracteres' })

export const RegisterBodySchema = z.object({
  name: userNameSchema,
  email: z
    .string({ message: 'Insira um E-mail valido' })
    .trim()
    .email({ message: 'Informe um e-mail válido' }),
  password: passwordSchema,
  institutionName: institutionNameSchema,
  institutionUrl: institutionUrlSchema,
})

export type RegisterBody = z.infer<typeof RegisterBodySchema>

export const UpdateAccountBodySchema = z
  .object({
    name: userNameSchema,
    institutionName: institutionNameSchema,
    institutionUrl: institutionUrlSchema,
    currentPassword: z.string().optional(),
    newPassword: z.string().optional(),
  })
  .superRefine((data, context) => {
    const newPassword = data.newPassword ?? ''
    const currentPassword = data.currentPassword ?? ''

    if (!newPassword && !currentPassword) {
      return
    }

    if (!currentPassword) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['currentPassword'],
        message: 'Informe a senha atual para alterar a senha',
      })
    }

    if (newPassword.length < 8) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['newPassword'],
        message: 'A nova senha deve ter no mínimo 8 caracteres',
      })
    }
  })

export type UpdateAccountBody = z.infer<typeof UpdateAccountBodySchema>
