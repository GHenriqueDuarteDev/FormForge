import type { CreateOfferBody, UpdateOfferBody } from '#shared/schemas/offers.schema'
import type {
  CreateOfferResponse,
  DeleteOfferResponse,
  OfferListItem,
  ReorderOfferFormFieldsResponse,
  UpdateOfferResponse,
} from '#shared/types/offers'
import {
  countOffersByLandingPageId,
  deleteOffer,
  findAllOffersByLandingPageId,
  findOfferById,
  insertOffer,
  patchOffer,
} from '~~/server/repositories/offers/offers.repository'
import { assertLandingPageOwnedByUser } from '~~/server/utils/assert-by-owner'
import { apiFail } from '~~/server/utils/api-response'
import { toOfferListItem } from './offers.mapper'
import { rewriteFormFieldsOrder } from './reorder-form-fields'

export async function listOffersByLandingPageId(
  landingPageId: string,
): Promise<OfferListItem[]> {
  const offers = await findAllOffersByLandingPageId(landingPageId)

  return offers.map(toOfferListItem)
}

export async function createOffer(
  userId: string,
  landingPageId: string,
  data: CreateOfferBody,
): Promise<CreateOfferResponse> {
  await assertLandingPageOwnedByUser(userId, landingPageId)

  const displayOrder = (await countOffersByLandingPageId(landingPageId)) + 1

  const offerId = await insertOffer({
    landingPageId,
    title: data.title,
    summary: data.summary ?? null,
    locationOrFormat: data.locationOrFormat ?? null,
    maxSlots: data.maxSlots ?? null,
    formFieldsSchema: data.formFieldsSchema,
    displayOrder,
  })

  if (!offerId) {
    apiFail(500, 'Não foi possível criar a oferta')
  }

  return { offerId }
}

export async function updateOffer(
  userId: string,
  landingPageId: string,
  offerId: string,
  data: UpdateOfferBody,
): Promise<UpdateOfferResponse> {
  await assertLandingPageOwnedByUser(userId, landingPageId)

  const offer = await findOfferById(offerId)

  if (!offer || offer.landingPageId !== landingPageId) {
    apiFail(404, 'Oferta não encontrada')
  }

  await patchOffer({
    offerId,
    landingPageId,
    title: data.title,
    summary: data.summary,
    locationOrFormat: data.locationOrFormat,
    maxSlots: data.maxSlots,
    formFieldsSchema: data.formFieldsSchema,
  })

  return { offerId }
}

export async function removeOffer(
  userId: string,
  landingPageId: string,
  offerId: string,
): Promise<DeleteOfferResponse> {
  await assertLandingPageOwnedByUser(userId, landingPageId)

  const offer = await findOfferById(offerId)

  if (!offer || offer.landingPageId !== landingPageId) {
    apiFail(404, 'Oferta não encontrada')
  }

  const deleted = await deleteOffer({ offerId, landingPageId })

  if (!deleted) {
    apiFail(500, 'Não foi possível excluir a oferta')
  }

  return { deleted: true }
}

export async function reorderOfferFormFields(
  userId: string,
  landingPageId: string,
  offerId: string,
  fieldIds: string[],
): Promise<ReorderOfferFormFieldsResponse> {
  await assertLandingPageOwnedByUser(userId, landingPageId)

  const offer = await findOfferById(offerId)

  if (!offer || offer.landingPageId !== landingPageId) {
    apiFail(404, 'Oferta não encontrada')
  }

  const formFieldsSchema = rewriteFormFieldsOrder(offer.formFieldsSchema, fieldIds)

  if (!formFieldsSchema) {
    apiFail(400, 'A lista de IDs deve conter exatamente os campos da oferta')
  }

  await patchOffer({
    offerId,
    landingPageId,
    formFieldsSchema,
  })

  return { offerId }
}
