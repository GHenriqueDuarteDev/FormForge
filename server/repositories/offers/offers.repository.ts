import { asc, eq } from 'drizzle-orm'
import { useDb } from '~~/server/database/connection'
import { offers } from '~~/server/database/schema'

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
