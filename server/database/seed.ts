import 'dotenv/config'
import { and, count, eq, inArray, isNull, like, or } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/mysql2'
import mysql from 'mysql2/promise'
import { DEFAULT_THEME_CONFIG } from '../../shared/constants/theme-config'
import type { DynamicFormField, ThemeConfig } from '../../shared/types/form-fields'
import { hashPassword } from '../services/auth/password'
import type { SnapshotFrozenPayload } from '../../shared/types/snapshots'
import { formTemplates, landingPages, offers, snapshots, submissions, users } from './schema'

const DEMO_EMAIL = 'admin@formforge.demo'
const DEMO_PASSWORD = 'senha123'
const DEMO_INSTITUTION = {
  name: 'UniForma',
  url: 'https://uniforma.example.com',
}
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

const eventoFormFields: DynamicFormField[] = [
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
]

type DemoOfferSeed = {
  title: string
  summary: string
  locationOrFormat: string
  maxSlots: number
  formFieldsSchema: DynamicFormField[]
  submissionCount: number
}

type DemoPageSeed = {
  title: string
  slug: string
  description: string
  primaryColor: string
  totalViews: number
  offers: DemoOfferSeed[]
}

const demoPages: DemoPageSeed[] = [
  {
    title: 'Semana da Tecnologia',
    slug: 'semana-da-tecnologia',
    description: 'Uma semana de oficinas e palestras gratuitas sobre tecnologia.\nEscolha uma atividade e faça sua inscrição.',
    primaryColor: '#1D4ED8',
    totalViews: 120,
    offers: [
      {
        title: 'Oficina de Vue e Nuxt',
        summary: 'Oficina prática para criar interfaces com Vue e Nuxt.',
        locationOrFormat: 'Online',
        maxSlots: 30,
        formFieldsSchema: [
          ...demoFormFields,
          {
            id: 'fld_turno',
            label: 'Turno preferido',
            type: 'select',
            required: true,
            options: ['Manhã', 'Tarde', 'Noite'],
            order: demoFormFields.length,
          },
        ],
        submissionCount: 7,
      },
      {
        title: 'Palestra de Inteligência Artificial',
        summary: 'Palestra sobre aplicações de inteligência artificial no dia a dia.',
        locationOrFormat: 'Presencial',
        maxSlots: 50,
        formFieldsSchema: eventoFormFields,
        submissionCount: 5,
      },
    ],
  },
  {
    title: 'Cursos Profissionalizantes 2026',
    slug: 'cursos-profissionalizantes-2026',
    description: 'Cursos gratuitos de qualificação profissional.\nAs vagas são limitadas.',
    primaryColor: '#B45309',
    totalViews: 400,
    offers: [
      {
        title: 'Excel Avançado',
        summary: 'Curso de fórmulas, tabelas dinâmicas e gráficos no Excel.',
        locationOrFormat: 'Presencial',
        maxSlots: 20,
        formFieldsSchema: [
          ...demoFormFields,
          {
            id: 'fld_novidades',
            label: 'Aceito receber novidades',
            type: 'checkbox',
            required: false,
            order: demoFormFields.length,
          },
        ],
        submissionCount: 10,
      },
      {
        title: 'Introdução à Programação',
        summary: 'Primeiros passos em lógica de programação.',
        locationOrFormat: 'Online',
        maxSlots: 4,
        formFieldsSchema: demoFormFields,
        submissionCount: 4,
      },
    ],
  },
]

const demoPeople = [
  'Ana Souza',
  'Bruno Lima',
  'Carla Mendes',
  'Diego Alves',
  'Elisa Rocha',
  'Felipe Costa',
  'Gabriela Martins',
  'Henrique Dias',
  'Isabela Nunes',
  'João Pereira',
  'Larissa Freitas',
  'Marcos Ribeiro',
  'Natália Castro',
  'Otávio Barbosa',
]

const demoCities = ['Recife', 'Olinda', 'Jaboatão dos Guararapes', 'Caruaru']

function toEmail(name: string) {
  return `${name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, '.')}@example.com`
}

function buildDemoAnswers(
  fields: DynamicFormField[],
  index: number,
): Record<string, unknown> {
  const name = demoPeople[index % demoPeople.length] ?? 'Pessoa Demo'
  const answers: Record<string, unknown> = {}

  for (const field of fields) {
    if (field.type === 'select' || field.type === 'radio') {
      const options = field.options ?? []
      answers[field.id] = options[index % options.length] ?? ''
    }
    else if (field.type === 'checkbox') {
      answers[field.id] = index % 2 === 0
    }
    else if (field.type === 'email') {
      answers[field.id] = toEmail(name)
    }
    else if (field.type === 'phone') {
      answers[field.id] = `(81) 9${String(8000 + index).padStart(4, '0')}-${String(1000 + index)}`
    }
    else if (field.type === 'cpf') {
      answers[field.id] = `${100 + index}.${200 + index}.${300 + index}-${String(10 + index)}`
    }
    else if (field.label === 'Data de nascimento') {
      answers[field.id] = `${String((index % 28) + 1).padStart(2, '0')}/${String((index % 12) + 1).padStart(2, '0')}/199${index % 10}`
    }
    else if (field.label === 'Cidade') {
      answers[field.id] = demoCities[index % demoCities.length]
    }
    else {
      answers[field.id] = name
    }
  }

  return answers
}

function daysAgo(days: number, index: number) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  date.setHours(9 + (index % 9), (index * 7) % 60, 0, 0)
  return date
}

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
      institutionName: DEMO_INSTITUTION.name,
      institutionUrl: DEMO_INSTITUTION.url,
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
    if (!existingUser?.institutionName) {
      await db
        .update(users)
        .set({
          institutionName: DEMO_INSTITUTION.name,
          institutionUrl: existingUser?.institutionUrl ?? DEMO_INSTITUTION.url,
        })
        .where(eq(users.id, userId))
      console.log(`Instituição do usuário demo definida: ${DEMO_INSTITUTION.name}`)
    }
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
      institution: DEMO_INSTITUTION,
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

  for (const demoPage of demoPages) {
    const [existingPage] = await db
      .select()
      .from(landingPages)
      .where(eq(landingPages.slug, demoPage.slug))
      .limit(1)

    let landingPageId = existingPage?.id
    let snapshotId = existingPage?.activeSnapshotId ?? null

    if (!landingPageId) {
      const themeConfig: ThemeConfig = {
        ...DEFAULT_THEME_CONFIG,
        primaryColor: demoPage.primaryColor,
      }

      const [insertedPage] = await db
        .insert(landingPages)
        .values({
          userId,
          title: demoPage.title,
          slug: demoPage.slug,
          description: demoPage.description,
          status: 'PUBLISHED',
          themeConfig,
          totalViews: demoPage.totalViews,
        })
        .$returningId()

      landingPageId = insertedPage?.id

      if (!landingPageId) {
        throw new Error(`Falha ao criar a página ${demoPage.slug}`)
      }

      const createdPageId = landingPageId

      await db.insert(offers).values(
        demoPage.offers.map((offer, index) => ({
          landingPageId: createdPageId,
          title: offer.title,
          summary: offer.summary,
          locationOrFormat: offer.locationOrFormat,
          maxSlots: offer.maxSlots,
          formFieldsSchema: offer.formFieldsSchema,
          displayOrder: index + 1,
        })),
      )

      const pageOffers = await db
        .select()
        .from(offers)
        .where(eq(offers.landingPageId, landingPageId))
        .orderBy(offers.displayOrder)

      const frozenPayload: SnapshotFrozenPayload = {
        id: landingPageId,
        slug: demoPage.slug,
        title: demoPage.title,
        description: demoPage.description,
        themeConfig,
        institution: DEMO_INSTITUTION,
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
          landingPageId,
          versionNumber: 1,
          frozenPayload,
        })
        .$returningId()

      if (!snapshot?.id) {
        throw new Error(`Falha ao criar snapshot da página ${demoPage.slug}`)
      }

      snapshotId = snapshot.id

      await db
        .update(landingPages)
        .set({ activeSnapshotId: snapshotId })
        .where(eq(landingPages.id, landingPageId))

      console.log(`Página de demonstração criada: /${demoPage.slug}`)
    }
    else {
      console.log(`Página de demonstração já existe: /${demoPage.slug}`)
    }

    if (!snapshotId) {
      console.log(`Página /${demoPage.slug} sem snapshot ativo; inscrições ignoradas.`)
      continue
    }

    const [submissionCount] = await db
      .select({ value: count() })
      .from(submissions)
      .where(eq(submissions.landingPageId, landingPageId))

    if ((submissionCount?.value ?? 0) > 0) {
      console.log(`Inscrições de /${demoPage.slug} já existem; seed ignorado.`)
      continue
    }

    const [activeSnapshot] = await db
      .select({ frozenPayload: snapshots.frozenPayload })
      .from(snapshots)
      .where(eq(snapshots.id, snapshotId))
      .limit(1)

    const pageId = landingPageId
    const activeSnapshotId = snapshotId
    const snapshotOffers = activeSnapshot?.frozenPayload.offers ?? []
    const submissionRows = demoPage.offers.flatMap((offerSeed, offerIndex) => {
      const offer = snapshotOffers.find(item => item.title === offerSeed.title)

      if (!offer) {
        return []
      }

      return Array.from({ length: offerSeed.submissionCount }, (_, index) => {
        const personIndex = offerIndex * 7 + index

        return {
          landingPageId: pageId,
          snapshotId: activeSnapshotId,
          offerId: offer.id,
          answersData: buildDemoAnswers(offer.formFieldsSchema, personIndex),
          ipHash: 'seed-demo',
          userAgent: 'FormForge seed',
          submittedAt: daysAgo(13 - ((personIndex * 3) % 14), personIndex),
        }
      })
    })

    if (submissionRows.length > 0) {
      await db.insert(submissions).values(submissionRows)
      console.log(`${submissionRows.length} inscrições criadas em /${demoPage.slug}`)
    }
  }

  const templateSeeds: Array<{ name: string, fields: DynamicFormField[] }> = [
    {
      name: TEMPLATE_INSCRICAO_NOME,
      fields: demoFormFields,
    },
    {
      name: TEMPLATE_EVENTO_NOME,
      fields: eventoFormFields,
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

  const demoLandingPages = await db
    .select({ id: landingPages.id })
    .from(landingPages)
    .where(eq(landingPages.userId, userId))

  const demoLandingPageIds = demoLandingPages.map(page => page.id)

  if (demoLandingPageIds.length > 0) {
    const demoSnapshots = await db
      .select({
        id: snapshots.id,
        frozenPayload: snapshots.frozenPayload,
      })
      .from(snapshots)
      .where(inArray(snapshots.landingPageId, demoLandingPageIds))

    let updatedSnapshots = 0

    for (const snapshot of demoSnapshots) {
      if (snapshot.frozenPayload.institution?.name) {
        continue
      }

      await db
        .update(snapshots)
        .set({
          frozenPayload: {
            ...snapshot.frozenPayload,
            institution: DEMO_INSTITUTION,
          },
        })
        .where(eq(snapshots.id, snapshot.id))

      updatedSnapshots += 1
    }

    if (updatedSnapshots > 0) {
      console.log(`${updatedSnapshots} snapshots demo atualizados com a instituição ${DEMO_INSTITUTION.name}.`)
    }
  }

  await connection.end()
}

seed().catch((error) => {
  console.error(error)
  process.exit(1)
})
