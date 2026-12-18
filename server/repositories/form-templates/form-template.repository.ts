import { and, desc, eq } from 'drizzle-orm'
import { useDb } from '~~/server/database/connection'
import { formTemplates } from '~~/server/database/schema'
import type { DynamicFormField } from '~~/shared/types/form-fields'

export async function findFormTemplatesByUser(userId: string) {
  const db = useDb()

  return db
    .select({
      id: formTemplates.id,
      name: formTemplates.name,
      fields: formTemplates.fields,
      updatedAt: formTemplates.updatedAt,
    })
    .from(formTemplates)
    .where(eq(formTemplates.userId, userId))
    .orderBy(desc(formTemplates.updatedAt))
}

export async function findFormTemplateById(params: {
  templateId: string
  userId: string
}) {
  const db = useDb()

  const [row] = await db
    .select({
      id: formTemplates.id,
      name: formTemplates.name,
      fields: formTemplates.fields,
      updatedAt: formTemplates.updatedAt,
    })
    .from(formTemplates)
    .where(
      and(
        eq(formTemplates.id, params.templateId),
        eq(formTemplates.userId, params.userId),
      ),
    )
    .limit(1)

  return row ?? null
}

export async function findFormTemplateByName(params: {
  userId: string
  name: string
}) {
  const db = useDb()

  const [row] = await db
    .select({ id: formTemplates.id })
    .from(formTemplates)
    .where(
      and(
        eq(formTemplates.userId, params.userId),
        eq(formTemplates.name, params.name),
      ),
    )
    .limit(1)

  return row ?? null
}

export async function insertFormTemplate(params: {
  userId: string
  name: string
  fields: DynamicFormField[]
}): Promise<string | null> {
  const db = useDb()

  const [result] = await db
    .insert(formTemplates)
    .values({
      userId: params.userId,
      name: params.name,
      fields: params.fields,
    })
    .$returningId()

  return result?.id ?? null
}

export async function patchFormTemplate(params: {
  templateId: string
  userId: string
  name?: string
  fields?: DynamicFormField[]
}) {
  const db = useDb()

  const values: {
    name?: string
    fields?: DynamicFormField[]
  } = {}

  if (params.name !== undefined) {
    values.name = params.name
  }

  if (params.fields !== undefined) {
    values.fields = params.fields
  }

  await db
    .update(formTemplates)
    .set(values)
    .where(
      and(
        eq(formTemplates.id, params.templateId),
        eq(formTemplates.userId, params.userId),
      ),
    )
}

export async function deleteFormTemplate(params: {
  templateId: string
  userId: string
}): Promise<boolean> {
  const db = useDb()

  const [result] = await db
    .delete(formTemplates)
    .where(
      and(
        eq(formTemplates.id, params.templateId),
        eq(formTemplates.userId, params.userId),
      ),
    )

  return result.affectedRows > 0
}
