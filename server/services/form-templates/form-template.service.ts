import type {
  ApplyFormTemplateBody,
  CreateFormTemplateBody,
  UpdateFormTemplateBody,
} from '#shared/schemas/form-templates.schema'
import type {
  ApplyFormTemplateResponse,
  CreateFormTemplateResponse,
  DeleteFormTemplateResponse,
  FormTemplateListItem,
  UpdateFormTemplateResponse,
} from '#shared/types/form-templates'
import {
  deleteFormTemplate,
  findFormTemplateById,
  findFormTemplatesByUser,
  insertFormTemplate,
  patchFormTemplate,
} from '~~/server/repositories/form-templates/form-template.repository'
import { findOfferById, patchOffer } from '~~/server/repositories/offers/offers.repository'
import { assertLandingPageOwnedByUser } from '~~/server/utils/assert-by-owner'
import { apiFail } from '~~/server/utils/api-response'
import { toFormTemplateListItem } from './form-template.mapper'

export async function listFormTemplates(userId: string): Promise<FormTemplateListItem[]> {
  const rows = await findFormTemplatesByUser(userId)
  return rows.map(toFormTemplateListItem)
}

export async function createFormTemplate(
  userId: string,
  data: CreateFormTemplateBody,
): Promise<CreateFormTemplateResponse> {
  const templateId = await insertFormTemplate({
    userId,
    name: data.name,
    fields: data.fields,
  })

  if (!templateId) {
    apiFail(500, 'Não foi possível criar o template')
  }

  return { templateId }
}

export async function updateFormTemplate(
  userId: string,
  templateId: string,
  data: UpdateFormTemplateBody,
): Promise<UpdateFormTemplateResponse> {
  const template = await findFormTemplateById({ templateId, userId })

  if (!template) {
    apiFail(404, 'Template não encontrado')
  }

  await patchFormTemplate({
    templateId,
    userId,
    name: data.name,
    fields: data.fields,
  })

  return { templateId }
}

export async function removeFormTemplate(
  userId: string,
  templateId: string,
): Promise<DeleteFormTemplateResponse> {
  const template = await findFormTemplateById({ templateId, userId })

  if (!template) {
    apiFail(404, 'Template não encontrado')
  }

  const deleted = await deleteFormTemplate({ templateId, userId })

  if (!deleted) {
    apiFail(500, 'Não foi possível excluir o template')
  }

  return { deleted: true }
}

export async function applyFormTemplateToOffer(
  userId: string,
  landingPageId: string,
  offerId: string,
  data: ApplyFormTemplateBody,
): Promise<ApplyFormTemplateResponse> {
  await assertLandingPageOwnedByUser(userId, landingPageId)

  const offer = await findOfferById(offerId)

  if (!offer || offer.landingPageId !== landingPageId) {
    apiFail(404, 'Oferta não encontrada')
  }

  const template = await findFormTemplateById({
    templateId: data.templateId,
    userId,
  })

  if (!template) {
    apiFail(404, 'Template não encontrado')
  }

  const fieldsCopy = template.fields.map(field => ({ ...field }))

  await patchOffer({
    offerId,
    landingPageId,
    formFieldsSchema: fieldsCopy,
  })

  return { offerId }
}
