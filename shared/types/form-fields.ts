import type { DynamicFieldType } from '../constants/field-types'

export type DynamicFormField = {
  id: string
  label: string
  placeholder?: string
  type: DynamicFieldType
  required: boolean
  options?: string[]
  validation?: {
    minLength?: number
    maxLength?: number
    regexPattern?: string
    regexErrorMessage?: string
  }
  order: number
}

export type ThemeConfig = {
  primaryColor?: string
  secondaryColor?: string
  backgroundColor?: string
  textColor?: string
}
