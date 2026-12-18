import { z } from 'zod'

export const PaginationQuerySchema = z.object({
  page: z.coerce
    .number({ message: 'Informe o número da página' })
    .int({ message: 'Informe um número de página válido' })
    .positive({ message: 'Informe um número de página maior que zero' })
    .default(1),
  pageSize: z.coerce
    .number({ message: 'Informe a quantidade de itens por página' })
    .int({ message: 'Informe uma quantidade válida de itens por página' })
    .positive({ message: 'Informe uma quantidade maior que zero' })
    .max(50, { message: 'Informe no máximo 50 itens por página' })
    .default(10),
})

export type PaginationQuery = z.infer<typeof PaginationQuerySchema>
