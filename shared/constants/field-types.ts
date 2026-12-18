export const DYNAMIC_FIELD_TYPES = [
  'text',
  'textarea',
  'number',
  'email',
  'phone',
  'cpf',
  'select',
  'radio',
  'checkbox',
] as const

export type DynamicFieldType = (typeof DYNAMIC_FIELD_TYPES)[number]
