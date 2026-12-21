import { describe, expect, it } from 'vitest'
import type { SnapshotFrozenPayload } from '../../../shared/types/snapshots'
import {
  buildExportFile,
  collectExportFields,
} from '../../../server/services/analytics/analytics.helpers'

function payload(fields: SnapshotFrozenPayload['offers'][number]['formFieldsSchema']): SnapshotFrozenPayload {
  return {
    id: 'lp_1',
    slug: 'demo',
    title: 'Demo',
    description: null,
    themeConfig: {},
    offers: [
      {
        id: 'offer_1',
        title: 'Oferta',
        summary: null,
        locationOrFormat: null,
        maxSlots: null,
        formFieldsSchema: fields,
        displayOrder: 0,
      },
    ],
  }
}

describe('export submissions', () => {
  it('une campos de versoes diferentes e deixa celula vazia quando a inscricao antiga nao tem o campo novo', () => {
    const fields = collectExportFields(
      [
        {
          versionNumber: 1,
          frozenPayload: payload([
            { id: 'fld_nome', label: 'Nome', type: 'text', required: true, order: 0 },
          ]),
        },
        {
          versionNumber: 2,
          frozenPayload: payload([
            { id: 'fld_nome', label: 'Nome completo', type: 'text', required: true, order: 0 },
            { id: 'fld_cpf', label: 'CPF', type: 'cpf', required: true, order: 1 },
          ]),
        },
      ],
      'offer_1',
    )

    expect(fields.map(field => field.id)).toEqual(['fld_nome', 'fld_cpf'])
    expect(fields[0]?.label).toBe('Nome completo')

    const csv = buildExportFile({
      format: 'csv',
      fields,
      rows: [
        {
          submittedAt: new Date('2026-01-10T12:00:00.000Z'),
          versionNumber: 1,
          answersData: { fld_nome: 'Ana' },
        },
      ],
    })

    expect(csv.startsWith('\uFEFF')).toBe(true)
    expect(csv).toContain('Data inscrição;Versão;Nome completo;CPF')
    expect(csv).toContain('2026-01-10T12:00:00.000Z;1;Ana;')
  })

  it('gera txt separado por tab', () => {
    const txt = buildExportFile({
      format: 'txt',
      fields: [
        { id: 'fld_nome', label: 'Nome', type: 'text', required: true, order: 0 },
      ],
      rows: [
        {
          submittedAt: new Date('2026-01-10T12:00:00.000Z'),
          versionNumber: 2,
          answersData: { fld_nome: 'Ana' },
        },
      ],
    })

    expect(txt).toBe('Data inscrição\tVersão\tNome\n2026-01-10T12:00:00.000Z\t2\tAna')
  })
})
