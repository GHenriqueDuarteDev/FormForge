import 'dotenv/config'
import { and, eq, inArray, like, or } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/mysql2'
import mysql from 'mysql2/promise'
import type { DynamicFormField } from '../../shared/types/form-fields'
import type { SnapshotFrozenPayload } from '../../shared/types/snapshots'
import { buildDynamicZodSchema } from '../../shared/schemas/dynamic-form.builder'
import { hashPassword } from '../services/auth/password'
import { formTemplates, landingPages, offers, snapshots, submissions, users } from './schema'
import {
  DEMO_EMAIL,
  DEMO_INSTITUTION,
  DEMO_PASSWORD,
  LEGACY_DEMO_SLUGS,
  portfolioPages,
  portfolioTemplates,
  type OfferSeed,
  type PageSeed,
  type VersionSeed,
} from './seed-data'

function createSeedDatabase(connection: mysql.Connection) {
  return drizzle(connection)
}

type SeedDatabase = ReturnType<typeof createSeedDatabase>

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
  'Paula Teixeira',
  'Rafael Gomes',
  'Sofia Cardoso',
  'Thiago Moreira',
  'Vitória Lopes',
  'William Araújo',
]

const demoCities = ['Recife', 'Olinda', 'Jaboatão dos Guararapes', 'Caruaru', 'Paulista']

const motivations = [
  'Quero desenvolver novas habilidades e ampliar minhas oportunidades profissionais.',
  'Tenho interesse em aprender com professores e colegas que atuam na área.',
  'Busco uma formação que me ajude a colocar em prática os projetos que estou planejando.',
  'Gostaria de conhecer melhor a área antes de escolher os próximos passos da minha carreira.',
]

function toEmail(name: string) {
  return `${name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, '.')}@example.com`
}

function cpfCheckDigit(digits: number[]) {
  const sum = digits.reduce((total, digit, index) => total + digit * (digits.length + 1 - index), 0)
  const remainder = (sum * 10) % 11
  return remainder === 10 ? 0 : remainder
}

function buildCpf(index: number) {
  const base = String(123456700 + index * 7919).slice(0, 9).padStart(9, '0')
  const digits = base.split('').map(Number)
  const first = cpfCheckDigit(digits)
  const second = cpfCheckDigit([...digits, first])
  const full = `${base}${first}${second}`
  return `${full.slice(0, 3)}.${full.slice(3, 6)}.${full.slice(6, 9)}-${full.slice(9)}`
}

function textAnswer(field: DynamicFormField, name: string, index: number) {
  const label = field.label.toLowerCase()

  if (field.type === 'textarea') {
    if (label.includes('resumo do trabalho')) {
      return 'Este trabalho apresenta experiências de inclusão em sala de aula e discute estratégias usadas por professores da educação básica.'
    }
    if (label.includes('apresentação da empresa')) {
      return 'Empresa local que oferece vagas de estágio e emprego para estudantes e recém-formados da região.'
    }
    if (label.includes('proposta')) {
      return 'Apresentação com repertório autoral, preparada para o público da mostra e com duração adequada à programação.'
    }
    if (label.includes('trajetória')) {
      return 'Atuo há vários anos na minha área e já acompanhei estudantes em projetos, estágios e escolhas de carreira.'
    }
    return motivations[index % motivations.length]
  }

  if (label.includes('nascimento')) {
    return `${String((index % 28) + 1).padStart(2, '0')}/${String((index % 12) + 1).padStart(2, '0')}/199${index % 10}`
  }
  if (label.includes('cidade')) {
    return demoCities[index % demoCities.length]
  }
  if (label.includes('matrícula')) {
    return String(20260000 + index * 37).slice(0, 8)
  }
  if (label.includes('empresa')) {
    return ['Padaria Horizonte', 'Studio Norte', 'Clínica Bem Viver', 'Loja do Bairro'][index % 4]
  }
  if (label.includes('instituição') || label.includes('escola')) {
    return ['UniForma', 'Escola Estadual Dom Pedro', 'Colégio Santa Clara', 'Instituto Recife'][index % 4]
  }
  if (label.includes('ano de conclusão')) {
    return String(2010 + (index % 15))
  }
  if (label.includes('título do trabalho')) {
    return 'Práticas de ensino inclusivo na educação básica'
  }
  if (field.validation?.regexPattern === '^\\d{8}$') {
    return String(20260000 + index * 37).slice(0, 8)
  }

  return name
}

function numberAnswer(field: DynamicFormField, index: number) {
  const label = field.label.toLowerCase()

  if (label.includes('nota') || label.includes('média')) {
    return String(6 + (index % 5) * 0.8).replace('.', ',')
  }
  if (label.includes('idade do aluno')) {
    return String(8 + (index % 9))
  }
  if (label.includes('idade')) {
    return String(18 + (index % 30))
  }
  if (label.includes('ano')) {
    return String(2008 + (index % 17))
  }
  if (label.includes('período')) {
    return String(1 + (index % 8))
  }
  if (label.includes('duração')) {
    return String(10 + (index % 5) * 5)
  }
  if (label.includes('ingressos')) {
    return String(1 + (index % 4))
  }
  if (label.includes('autores')) {
    return String(1 + (index % 3))
  }
  if (label.includes('experiência')) {
    return String(index % 12)
  }
  if (label.includes('vagas')) {
    return String(2 + (index % 8))
  }

  return String(1 + (index % 10))
}

function buildDemoAnswers(
  fields: DynamicFormField[],
  index: number,
): Record<string, unknown> {
  const name = demoPeople[index % demoPeople.length] ?? 'Pessoa Demo'
  const answers: Record<string, unknown> = {}

  for (const field of fields) {
    if (!field.required && field.type !== 'checkbox' && index % 5 === 4 && field.type !== 'select' && field.type !== 'radio') {
      answers[field.id] = ''
      continue
    }

    if (field.type === 'select' || field.type === 'radio') {
      const options = field.options ?? []
      answers[field.id] = options[index % Math.max(options.length, 1)] ?? ''
    }
    else if (field.type === 'checkbox') {
      answers[field.id] = index % 2 === 0
    }
    else if (field.type === 'email') {
      answers[field.id] = toEmail(name)
    }
    else if (field.type === 'phone') {
      answers[field.id] = `(81) 9${String(8000 + index).padStart(4, '0')}-${String(1000 + index).padStart(4, '0')}`
    }
    else if (field.type === 'cpf') {
      answers[field.id] = buildCpf(index)
    }
    else if (field.type === 'number') {
      answers[field.id] = numberAnswer(field, index)
    }
    else if (field.label === 'Nome do aluno') {
      answers[field.id] = demoPeople[(index + 5) % demoPeople.length]
    }
    else {
      answers[field.id] = textAnswer(field, name, index)
    }
  }

  const parsed = buildDynamicZodSchema(fields).safeParse(answers)
  if (!parsed.success) {
    throw new Error(`Respostas do seed inválidas: ${parsed.error.issues.map(issue => issue.message).join('; ')}`)
  }

  return parsed.data
}

function daysAgo(days: number, index: number) {
  const date = new Date()
  date.setDate(date.getDate() - Math.max(days, 0))
  date.setHours(9 + (index % 9), (index * 7) % 60, 0, 0)

  if (date.getTime() > Date.now()) {
    date.setTime(Date.now() - (index % 6 + 1) * 10 * 60 * 1000)
  }

  return date
}

type StoredOffer = {
  id: string
  key: string
  title: string
  summary: string | null
  locationOrFormat: string | null
  maxSlots: number | null
  formFieldsSchema: DynamicFormField[]
  displayOrder: number
}

function snapshotOffer(offer: StoredOffer) {
  return {
    id: offer.id,
    title: offer.title,
    summary: offer.summary,
    locationOrFormat: offer.locationOrFormat,
    maxSlots: offer.maxSlots,
    formFieldsSchema: offer.formFieldsSchema,
    displayOrder: offer.displayOrder,
  }
}

async function deleteLandingPages(db: SeedDatabase, pageIds: string[]) {
  if (pageIds.length === 0) {
    return
  }

  await db.delete(submissions).where(inArray(submissions.landingPageId, pageIds))
  await db.update(landingPages).set({ activeSnapshotId: null }).where(inArray(landingPages.id, pageIds))
  await db.delete(snapshots).where(inArray(snapshots.landingPageId, pageIds))
  await db.delete(offers).where(inArray(offers.landingPageId, pageIds))
  await db.delete(landingPages).where(inArray(landingPages.id, pageIds))
}

async function seed() {
  const connection = await mysql.createConnection({
    host: process.env.NUXT_DATABASE_HOST,
    port: Number(process.env.NUXT_DATABASE_PORT ?? 3306),
    user: process.env.NUXT_DATABASE_USER,
    password: process.env.NUXT_DATABASE_PASSWORD,
    database: process.env.NUXT_DATABASE_NAME,
  })

  const db = createSeedDatabase(connection)

  try {
    const [existingUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, DEMO_EMAIL))
      .limit(1)

    let userId = existingUser?.id

    if (!userId) {
      const passwordHash = await hashPassword(DEMO_PASSWORD)
      await db.insert(users).values({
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
        throw new Error('Falha ao criar usuário demo.')
      }

      console.log(`Usuário admin criado: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`)
    }
    else {
      await db
        .update(users)
        .set({
          institutionName: DEMO_INSTITUTION.name,
          institutionUrl: DEMO_INSTITUTION.url,
        })
        .where(eq(users.id, userId))
      console.log(`Usuário demo já existe: ${DEMO_EMAIL}`)
    }

    const legacyPages = await db
      .select({ id: landingPages.id, slug: landingPages.slug })
      .from(landingPages)
      .where(and(
        eq(landingPages.userId, userId),
        or(
          like(landingPages.slug, 'landing-page-demo-%'),
          inArray(landingPages.slug, LEGACY_DEMO_SLUGS),
        ),
      ))

    await deleteLandingPages(db, legacyPages.map(page => page.id))
    if (legacyPages.length > 0) {
      console.log(`${legacyPages.length} landing pages genéricas antigas removidas da conta demo.`)
    }

    for (const page of portfolioPages) {
      await seedPage(db, userId, page)
    }

    for (const template of portfolioTemplates) {
      const [existingTemplate] = await db
        .select({ id: formTemplates.id })
        .from(formTemplates)
        .where(and(
          eq(formTemplates.userId, userId),
          eq(formTemplates.name, template.name),
        ))
        .limit(1)

      if (existingTemplate) {
        await db
          .update(formTemplates)
          .set({ fields: template.fields })
          .where(eq(formTemplates.id, existingTemplate.id))
        console.log(`Template "${template.name}" atualizado.`)
      }
      else {
        await db.insert(formTemplates).values({
          userId,
          name: template.name,
          fields: template.fields,
        })
        console.log(`Template "${template.name}" criado.`)
      }
    }
  }
  finally {
    await connection.end()
  }
}

async function seedPage(
  db: SeedDatabase,
  userId: string,
  page: PageSeed,
) {
  const [existingPage] = await db
    .select()
    .from(landingPages)
    .where(eq(landingPages.slug, page.slug))
    .limit(1)

  if (existingPage && existingPage.userId !== userId) {
    console.log(`Slug /${page.slug} pertence a outro usuário; página ignorada.`)
    return
  }

  if (existingPage) {
    await deleteLandingPages(db, [existingPage.id])
  }

  const [insertedPage] = await db
    .insert(landingPages)
    .values({
      userId,
      title: page.title,
      slug: page.slug,
      description: page.description,
      status: page.status,
      themeConfig: page.themeConfig,
      totalViews: page.totalViews,
    })
    .$returningId()

  const landingPageId = insertedPage?.id
  if (!landingPageId) {
    throw new Error(`Falha ao criar a página ${page.slug}`)
  }

  if (page.offers.length > 0) {
    await db.insert(offers).values(
      page.offers.map((offer, index) => ({
        landingPageId,
        title: offer.title,
        summary: offer.summary,
        locationOrFormat: offer.locationOrFormat,
        maxSlots: offer.maxSlots,
        formFieldsSchema: offer.formFieldsSchema,
        displayOrder: index + 1,
      })),
    )
  }

  const storedRows = await db
    .select()
    .from(offers)
    .where(eq(offers.landingPageId, landingPageId))

  const storedOffers: StoredOffer[] = page.offers.map((offer, index) => {
    const stored = storedRows.find(row => row.title === offer.title && row.displayOrder === index + 1)
    if (!stored) {
      throw new Error(`Oferta "${offer.title}" não encontrada em /${page.slug}`)
    }

    return {
      id: stored.id,
      key: offer.key,
      title: stored.title,
      summary: stored.summary,
      locationOrFormat: stored.locationOrFormat,
      maxSlots: stored.maxSlots,
      formFieldsSchema: stored.formFieldsSchema,
      displayOrder: stored.displayOrder,
    }
  })

  if (page.status === 'DRAFT') {
    console.log(`Rascunho criado: ${page.title}`)
    return
  }

  const versions: VersionSeed[] = page.versions ?? [{
    versionNumber: 1,
    publishedDaysAgo: page.submissionsOlderThanDays ? page.submissionsOlderThanDays + 20 : 20,
    offers: page.offers.map(offer => ({ key: offer.key })),
  }]

  const snapshotIds = new Map<number, string>()
  const payloads = new Map<number, SnapshotFrozenPayload>()

  for (const version of versions) {
    const versionOffers = version.offers.flatMap((versionOffer, index) => {
      const current = storedOffers.find(offer => offer.key === versionOffer.key)
      if (!current) {
        return []
      }

      return [{
        ...current,
        title: versionOffer.title ?? current.title,
        summary: versionOffer.summary === undefined ? current.summary : versionOffer.summary,
        formFieldsSchema: versionOffer.formFieldsSchema ?? current.formFieldsSchema,
        displayOrder: index + 1,
      }]
    })

    const frozenPayload: SnapshotFrozenPayload = {
      id: landingPageId,
      slug: page.slug,
      title: version.title ?? page.title,
      description: version.description ?? page.description,
      themeConfig: page.themeConfig,
      institution: DEMO_INSTITUTION,
      offers: versionOffers.map(snapshotOffer),
    }

    const [snapshot] = await db
      .insert(snapshots)
      .values({
        landingPageId,
        versionNumber: version.versionNumber,
        frozenPayload,
        publishedAt: daysAgo(version.publishedDaysAgo, version.versionNumber),
      })
      .$returningId()

    if (!snapshot?.id) {
      throw new Error(`Falha ao criar snapshot da página ${page.slug}`)
    }

    snapshotIds.set(version.versionNumber, snapshot.id)
    payloads.set(version.versionNumber, frozenPayload)
  }

  const latestVersion = Math.max(...versions.map(version => version.versionNumber))
  const activeSnapshotId = snapshotIds.get(latestVersion)
  if (!activeSnapshotId) {
    throw new Error(`Snapshot ativo ausente em /${page.slug}`)
  }

  await db
    .update(landingPages)
    .set({ activeSnapshotId })
    .where(eq(landingPages.id, landingPageId))

  const submissionRows = buildSubmissionRows(page, landingPageId, storedOffers, snapshotIds, payloads)
  if (submissionRows.length > 0) {
    await db.insert(submissions).values(submissionRows)
  }

  console.log(`Página criada: ${page.title} (/${page.slug}) — ${page.status}, ${submissionRows.length} inscrições`)
}

function buildSubmissionRows(
  page: PageSeed,
  landingPageId: string,
  storedOffers: StoredOffer[],
  snapshotIds: Map<number, string>,
  payloads: Map<number, SnapshotFrozenPayload>,
) {
  const rows: Array<typeof submissions.$inferInsert> = []
  const latestVersion = Math.max(...snapshotIds.keys())
  let personIndex = 0

  page.offers.forEach((offerSeed: OfferSeed, offerIndex) => {
    const stored = storedOffers.find(offer => offer.key === offerSeed.key)
    if (!stored) {
      return
    }

    const batches = [
      ...Object.entries(offerSeed.historicalSubmissions ?? {}).map(([version, count]) => ({
        version: Number(version),
        count,
        historical: true,
      })),
      { version: latestVersion, count: offerSeed.submissionCount, historical: false },
    ]

    for (const batch of batches) {
      const snapshotId = snapshotIds.get(batch.version)
      const snapshotOfferData = payloads.get(batch.version)?.offers.find(offer => offer.id === stored.id)
      if (!snapshotId || !snapshotOfferData) {
        continue
      }

      for (let index = 0; index < batch.count; index += 1) {
        const currentPerson = personIndex
        personIndex += 1

        let submittedDaysAgo: number
        if (batch.historical) {
          submittedDaysAgo = (page.submissionsOlderThanDays ?? 18) + 8 + ((currentPerson * 3) % 10)
          if (page.submissionsOlderThanDays) {
            submittedDaysAgo = page.submissionsOlderThanDays + ((currentPerson * 3) % 20)
          }
        }
        else if (page.submissionsOlderThanDays) {
          submittedDaysAgo = page.submissionsOlderThanDays + ((currentPerson * 5) % 30)
        }
        else {
          submittedDaysAgo = (offerIndex * 2 + index * 3) % 21
        }

        rows.push({
          landingPageId,
          snapshotId,
          offerId: stored.id,
          answersData: buildDemoAnswers(snapshotOfferData.formFieldsSchema, currentPerson),
          ipHash: 'seed-demo',
          userAgent: 'FormForge seed',
          submittedAt: daysAgo(submittedDaysAgo, currentPerson),
        })
      }
    }
  })

  return rows
}

seed().catch((error) => {
  console.error(error)
  process.exit(1)
})
