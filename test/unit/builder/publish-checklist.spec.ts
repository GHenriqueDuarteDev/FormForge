import { describe, expect, it } from 'vitest'
import {
  buildPublishChecklist,
  canPublishLandingPage,
} from '../../../layers/builder/app/utils/publish-checklist'

const readyOffer = {
  id: 'offer_1',
  title: 'Oficina de Vue e Nuxt',
  formFieldsSchema: [{ id: 'fld_nome' }],
}

describe('buildPublishChecklist', () => {
  it('marca conteúdo pendente quando o rascunho está sujo', () => {
    const items = buildPublishChecklist({
      isDirty: true,
      offers: [readyOffer],
      institutionName: 'UniForma',
    })

    expect(items.find(item => item.id === 'saved')?.done).toBe(false)
    expect(canPublishLandingPage(items)).toBe(false)
  })

  it('exige ao menos uma oferta', () => {
    const items = buildPublishChecklist({
      isDirty: false,
      offers: [],
      institutionName: 'UniForma',
    })

    expect(items.find(item => item.id === 'offers')?.done).toBe(false)
    expect(items.find(item => item.id === 'fields')?.done).toBe(false)
    expect(canPublishLandingPage(items)).toBe(false)
  })

  it('aponta a oferta sem perguntas', () => {
    const items = buildPublishChecklist({
      isDirty: false,
      offers: [
        readyOffer,
        {
          id: 'offer_2',
          title: 'Palestra',
          formFieldsSchema: [],
        },
      ],
      institutionName: 'UniForma',
    })

    const fieldsItem = items.find(item => item.id === 'fields')

    expect(fieldsItem?.done).toBe(false)
    expect(fieldsItem?.offerId).toBe('offer_2')
    expect(fieldsItem?.label).toBe('Incluir perguntas em “Palestra”')
    expect(canPublishLandingPage(items)).toBe(false)
  })

  it('exige o nome da instituição', () => {
    const items = buildPublishChecklist({
      isDirty: false,
      offers: [readyOffer],
      institutionName: '   ',
    })

    expect(items.find(item => item.id === 'institution')?.done).toBe(false)
    expect(canPublishLandingPage(items)).toBe(false)
  })

  it('libera a publicação quando todos os itens estão prontos', () => {
    const items = buildPublishChecklist({
      isDirty: false,
      offers: [readyOffer],
      institutionName: 'UniForma',
    })

    expect(canPublishLandingPage(items)).toBe(true)
  })
})
