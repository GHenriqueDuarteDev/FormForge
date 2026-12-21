import { describe, expect, it } from 'vitest'
import {
  buildConversionFeedback,
  calculateConversionRate,
  calculateRemainingSlots,
} from '../../../server/services/analytics/analytics.helpers'

describe('analytics metrics', () => {
  it('retorna conversao 0 e feedback empty quando nao ha views', () => {
    const conversionRate = calculateConversionRate(3, 0)

    expect(conversionRate).toBe(0)
    expect(buildConversionFeedback(conversionRate, 0)).toEqual({
      level: 'empty',
      message: 'Ainda não há visualizações suficientes para avaliar a conversão.',
    })
  })

  it('calcula a taxa de conversao', () => {
    expect(calculateConversionRate(10, 200)).toBe(5)
  })

  it('zera vagas restantes quando a oferta esgota', () => {
    expect(calculateRemainingSlots(10, 10)).toBe(0)
  })

  it('nao deixa vagas restantes negativas', () => {
    expect(calculateRemainingSlots(10, 12)).toBe(0)
  })

  it('mantem vagas ilimitadas como null', () => {
    expect(calculateRemainingSlots(null, 4)).toBeNull()
  })
})
