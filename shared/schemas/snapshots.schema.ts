import { z } from 'zod'

export const SnapshotIdParamSchema = z.object({
  id: z.string({ message: 'Informe o ID do snapshot' })
    .trim()
    .min(1, { message: 'Informe o ID do snapshot' })
    .max(128, { message: 'ID do snapshot inválido' }),
})
