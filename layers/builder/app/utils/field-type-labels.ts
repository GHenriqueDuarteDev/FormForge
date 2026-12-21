import type { DynamicFieldType } from '#shared/constants/field-types'

export const FIELD_TYPE_LABELS: Record<DynamicFieldType, string> = {
  text: 'Texto curto',
  textarea: 'Texto longo',
  number: 'Número',
  email: 'E-mail',
  phone: 'Telefone',
  cpf: 'CPF',
  select: 'Lista de opções',
  radio: 'Escolha única',
  checkbox: 'Caixa de confirmação',
}
