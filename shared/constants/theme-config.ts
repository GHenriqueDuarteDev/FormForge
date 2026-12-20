import type { ThemeConfig } from '../types/form-fields'

export const DEFAULT_THEME_CONFIG: Required<ThemeConfig> = {
  primaryColor: '#008242',
  secondaryColor: '#3A9F48',
  backgroundColor: '#F4F7F5',
  textColor: '#0A0A0A',
}

export const THEME_COLOR_KEYS = [
  'primaryColor',
  'secondaryColor',
  'backgroundColor',
  'textColor',
] as const
