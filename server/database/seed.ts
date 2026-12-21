import 'dotenv/config'
import { and, count, eq, inArray, isNull, like, or } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/mysql2'
import mysql from 'mysql2/promise'
import type { DynamicFormField } from '../../shared/types/form-fields'
import { hashPassword } from '../services/auth/password'
import type { SnapshotFrozenPayload } from '../../shared/types/snapshots'
import { formTemplates, landingPages, offers, snapshots, users } from './schema'

const DEMO_EMAIL = 'admin@formforge.demo'
const DEMO_PASSWORD = 'senha123'
const LANDING_PAGES_TO_SEED = 25
const DND_DEMO_SLUG = 'dnd-form-fields-demo'
const DND_DEMO_TITLES = ['Demo Drag and Drop — Formulário', 'Demo DnD — Rascunho local']
const TEMPLATE_INSCRICAO_NOME = 'Inscrição padrão'
const TEMPLATE_EVENTO_NOME = 'Evento rápido'

const statuses = ['DRAFT', 'PUBLISHED', 'UNPUBLISHED'] as const

const demoFormFields: DynamicFormField[] = [
  {
    id: 'fld_nome',
    label: 'Nome completo',
    type: 'text',
    required: true,
    placeholder: 'Seu nome',
    order: 0,
  },
  {
    id: 'fld_email',
    label: 'E-mail',
    type: 'email',
    required: true,
    placeholder: 'voce@email.com',
    order: 1,
  },
  {
    id: 'fld_telefone',
    label: 'Telefone',
    type: 'phone',
    required: false,
    order: 2,
  },
  {
    id: 'fld_cpf',
    label: 'CPF',
    type: 'cpf',
    required: true,
    order: 3,
  },
  {
    id: 'fld_nascimento',
    label: 'Data de nascimento',
    type: 'text',
    required: false,
    placeholder: 'DD/MM/AAAA',
    order: 4,
  },
  {
    id: 'fld_cidade',
    label: 'Cidade',
    type: 'text',
    required: false,
    order: 5,
  },
]

async function seed() {
  const connection = await mysql.createConnection({
    host: process.env.NUXT_DATABASE_HOST,
    port: Number(process.env.NUXT_DATABASE_PORT ?? 3306),
    user: process.env.NUXT_DATABASE_USER,
    password: process.env.NUXT_DATABASE_PASSWORD,
    database: process.env.NUXT_DATABASE_NAME,
  })

  const db = drizzle(connection)

  const [existingUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, DEMO_EMAIL))
    .limit(1)

  let userId = existingUser?.id

  if (!userId) {
    const passwordHash = await hashPassword(DEMO_PASSWORD)
    const insertResult = await db.insert(users).values({
      name: 'Admin Demo',
      email: DEMO_EMAIL,
      passwordHash,
    })

    const [createdUser] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, DEMO_EMAIL))
      .limit(1)

    userId = createdUser?.id

    if (!userId) {
      throw new Error(`Falha ao criar usuário demo. Insert info: ${JSON.stringify(insertResult)}`)
    }

    console.log(`Usuário admin criado: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`)
  }
  else {
    console.log(`Usuário demo já existe: ${DEMO_EMAIL}`)
  }

  const [landingPageCount] = await db
    .select({ value: count() })
    .from(landingPages)
    .where(eq(landingPages.userId, userId))

  const currentCount = landingPageCount?.value ?? 0

  if (currentCount < LANDING_PAGES_TO_SEED) {
    const missingCount = LANDING_PAGES_TO_SEED - currentCount
    const values = Array.from({ length: missingCount }, (_, index) => {
      const sequence = currentCount + index + 1
      return {
        userId,
        title: `Landing Page Demo ${sequence}`,
        slug: `landing-page-demo-${sequence}`,
        description: `Página de demonstração número ${sequence} para testar listagem e paginação.`,
        status: statuses[index % statuses.length],
        themeConfig: {
          primaryColor: '#008242',
          secondaryColor: '#3A9F48',
          backgroundColor: '#F4F7F5',
          textColor: '#0A0A0A',
        },
        totalViews: sequence * 3,
      }
    })

    await db.insert(landingPages).values(values)
    console.log(`${missingCount} landing pages criadas para ${DEMO_EMAIL} (total alvo: ${LANDING_PAGES_TO_SEED}).`)
  }
  else {
    console.log(`Seed de landing pages ignorado: já existem ${currentCount} registros.`)
  }

  const [dndLandingPage] = await db
    .select({ id: landingPages.id })
    .from(landingPages)
    .where(or(
      eq(landingPages.slug, DND_DEMO_SLUG),
      and(
        eq(landingPages.userId, userId),
        inArray(landingPages.title, DND_DEMO_TITLES),
      ),
    ))
    .limit(1)

  let dndLandingPageId = dndLandingPage?.id

  if (!dndLandingPageId) {
    const [inserted] = await db
      .insert(landingPages)
      .values({
        userId,
        title: 'Demo Drag and Drop — Formulário',
        slug: DND_DEMO_SLUG,
        description: 'Landing page dedicada a testar a ordenação de perguntas por drag and drop.',
        status: 'DRAFT',
        themeConfig: {
          primaryColor: '#008242',
          secondaryColor: '#3A9F48',
          backgroundColor: '#F4F7F5',
          textColor: '#0A0A0A',
        },
        totalViews: 0,
      })
      .$returningId()

    dndLandingPageId = inserted?.id

    if (!dndLandingPageId) {
      throw new Error('Falha ao criar landing page de demo DnD')
    }

    console.log(`Landing page DnD criada: /${DND_DEMO_SLUG}`)
  }
  else {
    console.log(`Landing page DnD já existe: /${DND_DEMO_SLUG}`)
  }

  const [existingOfferCount] = await db
    .select({ value: count() })
    .from(offers)
    .where(eq(offers.landingPageId, dndLandingPageId))

  if ((existingOfferCount?.value ?? 0) === 0) {
    await db.insert(offers).values({
      landingPageId: dndLandingPageId,
      title: 'Curso de Capacitação Demo',
      summary: 'Oferta com formulário dinâmico para testar reordenação de perguntas.',
      locationOrFormat: 'Online',
      maxSlots: 40,
      formFieldsSchema: demoFormFields,
      displayOrder: 1,
    })
    console.log('Offer com perguntas demo criada na LP DnD.')
  }
  else {
    console.log('Offer demo DnD já existe; seed de offer ignorado.')
  }

  const publishedWithoutSnapshot = await db
    .select()
    .from(landingPages)
    .where(and(
      eq(landingPages.userId, userId),
      eq(landingPages.status, 'PUBLISHED'),
      isNull(landingPages.activeSnapshotId),
      like(landingPages.slug, 'landing-page-demo-%'),
    ))

  for (const landingPage of publishedWithoutSnapshot) {
    const existingOffers = await db
      .select()
      .from(offers)
      .where(eq(offers.landingPageId, landingPage.id))

    let pageOffers = existingOffers

    if (pageOffers.length === 0) {
      await db.insert(offers).values({
        landingPageId: landingPage.id,
        title: 'Inscrição',
        summary: 'Oferta de demonstração para a página pública.',
        locationOrFormat: 'Online',
        maxSlots: 30,
        formFieldsSchema: demoFormFields,
        displayOrder: 1,
      })

      pageOffers = await db
        .select()
        .from(offers)
        .where(eq(offers.landingPageId, landingPage.id))
    }

    const frozenPayload: SnapshotFrozenPayload = {
      id: landingPage.id,
      slug: landingPage.slug,
      title: landingPage.title,
      description: landingPage.description,
      themeConfig: landingPage.themeConfig,
      offers: pageOffers.map(offer => ({
        id: offer.id,
        title: offer.title,
        summary: offer.summary,
        locationOrFormat: offer.locationOrFormat,
        maxSlots: offer.maxSlots,
        formFieldsSchema: offer.formFieldsSchema,
        displayOrder: offer.displayOrder,
      })),
    }

    const [snapshot] = await db
      .insert(snapshots)
      .values({
        landingPageId: landingPage.id,
        versionNumber: 1,
        frozenPayload,
      })
      .$returningId()

    if (!snapshot?.id) {
      throw new Error(`Falha ao criar snapshot da página ${landingPage.slug}`)
    }

    await db
      .update(landingPages)
      .set({ activeSnapshotId: snapshot.id })
      .where(eq(landingPages.id, landingPage.id))

    console.log(`Snapshot criado para a página publicada /${landingPage.slug}`)
  }

  if (publishedWithoutSnapshot.length === 0) {
    console.log('Todas as páginas demo publicadas já têm snapshot.')
  }

  const templateSeeds: Array<{ name: string, fields: DynamicFormField[] }> = [
    {
      name: TEMPLATE_INSCRICAO_NOME,
      fields: demoFormFields,
    },
    {
      name: TEMPLATE_EVENTO_NOME,
      fields: [
        {
          id: 'fld_evt_nome',
          label: 'Nome',
          type: 'text',
          required: true,
          order: 0,
        },
        {
          id: 'fld_evt_email',
          label: 'E-mail',
          type: 'email',
          required: true,
          order: 1,
        },
        {
          id: 'fld_evt_interesse',
          label: 'Como ficou sabendo do evento?',
          type: 'select',
          required: false,
          options: ['Instagram', 'Indicação', 'Site', 'Outro'],
          order: 2,
        },
      ],
    },
  ]

  for (const template of templateSeeds) {
    const [existingTemplate] = await db
      .select({ id: formTemplates.id })
      .from(formTemplates)
      .where(eq(formTemplates.name, template.name))
      .limit(1)

    if (existingTemplate) {
      console.log(`Template "${template.name}" já existe; seed ignorado.`)
      continue
    }

    await db.insert(formTemplates).values({
      userId,
      name: template.name,
      fields: template.fields,
    })
    console.log(`Template "${template.name}" criado.`)
  }

  await connection.end()
}

seed().catch((error) => {
  console.error(error)
  process.exit(1)
})
