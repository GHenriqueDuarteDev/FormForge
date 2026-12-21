import type { AnalyticsFeedback } from '../../../shared/types/analytics'
import type { DynamicFormField } from '../../../shared/types/form-fields'
import type { SnapshotFrozenPayload } from '../../../shared/types/snapshots'

const CSV_SEPARATOR = ';'
const TXT_SEPARATOR = '\t'

export function calculateConversionRate(
  totalSubmissions: number,
  totalViews: number,
) {
  if (totalViews <= 0) {
    return 0
  }

  return (totalSubmissions / totalViews) * 100
}

export function calculateRemainingSlots(
  maxSlots: number | null,
  occupiedSlots: number,
) {
  if (maxSlots === null) {
    return null
  }

  return Math.max(0, maxSlots - occupiedSlots)
}

export function buildConversionFeedback(
  conversionRate: number,
  totalViews: number,
): AnalyticsFeedback {
  if (totalViews <= 0) {
    return {
      level: 'empty',
      message:
        'Ainda não há visualizações suficientes para avaliar a conversão.',
    }
  }

  if (conversionRate < 5) {
    return {
      level: 'low',
      message:
        'A taxa de conversão está baixa. Revise a oferta e o formulário.',
    }
  }

  if (conversionRate <= 15) {
    return {
      level: 'medium',
      message:
        'A taxa de conversão está estável. Há espaço para melhorar a página.',
    }
  }

  return {
    level: 'high',
    message: 'A taxa de conversão está alta. A página está convertendo bem.',
  }
}

export function collectExportFields(
  snapshots: Array<{
    versionNumber: number
    frozenPayload: SnapshotFrozenPayload
  }>,
  offerId: string,
) {
  const fieldsById = new Map<string, DynamicFormField>()
  const orderedSnapshots = [...snapshots].sort(
    (left, right) => left.versionNumber - right.versionNumber,
  )

  for (const snapshot of orderedSnapshots) {
    const offer = snapshot.frozenPayload.offers.find(
      item => item.id === offerId,
    )
    if (!offer) {
      continue
    }

    const fields = [...offer.formFieldsSchema].sort(
      (left, right) => left.order - right.order,
    )

    for (const field of fields) {
      fieldsById.set(field.id, field)
    }
  }

  return [...fieldsById.values()]
}

export function formatAnswerValue(value: unknown) {
  if (value === null || value === undefined) {
    return ''
  }

  if (Array.isArray(value)) {
    return value.map(item => String(item)).join(', ')
  }

  if (typeof value === 'boolean') {
    return value ? 'Sim' : 'Não'
  }

  return String(value)
}

function sanitizeCell(value: string, format: 'csv' | 'txt') {
  const withoutBreaks = value.replace(/\r?\n/g, ' ')

  if (format === 'txt') {
    return withoutBreaks.replace(/\t/g, ' ')
  }

  if (withoutBreaks.includes(CSV_SEPARATOR) || withoutBreaks.includes('"')) {
    return `"${withoutBreaks.replace(/"/g, '""')}"`
  }

  return withoutBreaks
}

export function buildExportFile(params: {
  format: 'csv' | 'txt'
  fields: DynamicFormField[]
  rows: Array<{
    submittedAt: Date
    versionNumber: number | null
    answersData: Record<string, unknown>
  }>
}) {
  const separator = params.format === 'csv' ? CSV_SEPARATOR : TXT_SEPARATOR
  const headers = [
    'Data inscrição',
    'Versão',
    ...params.fields.map(field => field.label),
  ]

  const lines = [
    headers
      .map(header => sanitizeCell(header, params.format))
      .join(separator),
    ...params.rows.map((row) => {
      const cells = [
        row.submittedAt.toISOString(),
        row.versionNumber === null ? '' : String(row.versionNumber),
        ...params.fields.map(field =>
          formatAnswerValue(row.answersData[field.id]),
        ),
      ]

      return cells
        .map(cell => sanitizeCell(cell, params.format))
        .join(separator)
    }),
  ]

  const content = lines.join('\n')

  if (params.format === 'csv') {
    return `\uFEFF${content}`
  }

  return content
}
