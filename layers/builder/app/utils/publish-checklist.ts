export type PublishChecklistItemId
  = | 'saved'
    | 'offers'
    | 'fields'
    | 'institution'

export type PublishChecklistItem = {
  id: PublishChecklistItemId
  label: string
  done: boolean
  offerId?: string
}

export function buildPublishChecklist(input: {
  isDirty: boolean
  offers: Array<{
    id: string
    title: string
    formFieldsSchema: unknown[]
  }>
  institutionName: string | null | undefined
}): PublishChecklistItem[] {
  const offerWithoutFields = input.offers.find(
    offer => offer.formFieldsSchema.length === 0,
  )
  const hasOffers = input.offers.length > 0
  const institutionName = input.institutionName?.trim() ?? ''

  return [
    {
      id: 'saved',
      label: 'Salvar o conteúdo da página',
      done: !input.isDirty,
    },
    {
      id: 'offers',
      label: 'Adicionar ao menos uma oferta',
      done: hasOffers,
    },
    {
      id: 'fields',
      label: offerWithoutFields
        ? `Incluir perguntas em “${offerWithoutFields.title}”`
        : 'Incluir perguntas em cada oferta',
      done: hasOffers && !offerWithoutFields,
      offerId: offerWithoutFields?.id,
    },
    {
      id: 'institution',
      label: 'Informar o nome da instituição na conta',
      done: institutionName.length > 0,
    },
  ]
}

export function canPublishLandingPage(items: PublishChecklistItem[]) {
  return items.every(item => item.done)
}
