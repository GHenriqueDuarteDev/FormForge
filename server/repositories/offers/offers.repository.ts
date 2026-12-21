import { and, asc, count, eq } from 'drizzle-orm'
import { useDb } from '~~/server/database/connection'
import { offers } from '~~/server/database/schema'
import type { DynamicFormField } from '~~/shared/types/form-fields'

export async function countOffersByLandingPageId(landingPageId: string) {
  const db = useDb()

  const [row] = await db
    .select({ value: count() })
    .from(offers)
    .where(eq(offers.landingPageId, landingPageId))

  return row?.value ?? 0
}

export async function findOfferById(offerId: string) {
  const db = useDb()

  const [row] = await db
    .select({
      id: offers.id,
      landingPageId: offers.landingPageId,
      title: offers.title,
      summary: offers.summary,
      locationOrFormat: offers.locationOrFormat,
      maxSlots: offers.maxSlots,
      formFieldsSchema: offers.formFieldsSchema,
      displayOrder: offers.displayOrder,
    })
    .from(offers)
    .where(eq(offers.id, offerId))
    .limit(1)

  return row ?? null
}

export async function findAllOffersByLandingPageId(landingPageId: string) {
  const db = useDb()

  return db
    .select({
      id: offers.id,
      title: offers.title,
      summary: offers.summary,
      locationOrFormat: offers.locationOrFormat,
      maxSlots: offers.maxSlots,
      formFieldsSchema: offers.formFieldsSchema,
      displayOrder: offers.displayOrder,
    })
    .from(offers)
    .where(eq(offers.landingPageId, landingPageId))
    .orderBy(asc(offers.displayOrder))
}

export async function insertOffer(params: {
  landingPageId: string
  title: string
  summary: string | null
  locationOrFormat: string | null
  maxSlots: number | null
  formFieldsSchema: DynamicFormField[]
  displayOrder: number
}) {
  const db = useDb()

  const [result] = await db
    .insert(offers)
    .values({
      landingPageId: params.landingPageId,
      title: params.title,
      summary: params.summary,
      locationOrFormat: params.locationOrFormat,
      maxSlots: params.maxSlots,
      formFieldsSchema: params.formFieldsSchema,
      displayOrder: params.displayOrder,
    })
    .$returningId()

  return result?.id ?? null
}

export async function patchOffer(params: {
  offerId: string
  landingPageId: string
  title?: string
  summary?: string | null
  locationOrFormat?: string | null
  maxSlots?: number | null
  formFieldsSchema?: DynamicFormField[]
}) {
  const db = useDb()

  const values: {
    title?: string
    summary?: string | null
    locationOrFormat?: string | null
    maxSlots?: number | null
    formFieldsSchema?: DynamicFormField[]
  } = {}

  if (params.title !== undefined) {
    values.title = params.title
  }

  if (params.summary !== undefined) {
    values.summary = params.summary
  }

  if (params.locationOrFormat !== undefined) {
    values.locationOrFormat = params.locationOrFormat
  }

  if (params.maxSlots !== undefined) {
    values.maxSlots = params.maxSlots
  }

  if (params.formFieldsSchema !== undefined) {
    values.formFieldsSchema = params.formFieldsSchema
  }

  await db
    .update(offers)
    .set(values)
    .where(
      and(
        eq(offers.id, params.offerId),
        eq(offers.landingPageId, params.landingPageId),
      ),
    )
}

export async function deleteOffer(params: {
  offerId: string
  landingPageId: string
}) {
  const db = useDb()

  const [result] = await db
    .delete(offers)
    .where(
      and(
        eq(offers.id, params.offerId),
        eq(offers.landingPageId, params.landingPageId),
      ),
    )

  return result.affectedRows > 0
}
