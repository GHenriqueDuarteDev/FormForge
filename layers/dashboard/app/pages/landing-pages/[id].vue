<script setup lang="ts">
import type { DynamicFormField } from '#shared/types/form-fields'
import type { LandingPageStatus } from '#shared/types/landing-page'
import type { OfferListItem } from '#shared/types/offers'
import { BarChart3, Copy, ExternalLink, Eye, PackageOpen, Pencil, Plus, RotateCcw } from '@lucide/vue'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const route = useRoute()
const landingPageId = computed(() => route.params.id as string)
const { landingPage, pending, error, refresh }
  = await useLandingPage(landingPageId)
const { analytics, pending: analyticsPending } = await useLandingPageAnalytics(landingPageId)
const appUrl = useRuntimeConfig().public.appUrl

const isPublished = computed(() => landingPage.value?.status === 'PUBLISHED')

const breadcrumbItems = computed(() =>
  buildLandingPageBreadcrumb({
    landingPageId: landingPageId.value,
    title: landingPage.value?.title,
    section: 'details',
  }),
)

const publicPagePath = computed(() =>
  landingPage.value
    ? formatLandingPagePublicPath(landingPage.value.slug)
    : '',
)
const isCopying = ref(false)
const copied = ref(false)
let copiedResetTimeout: ReturnType<typeof setTimeout> | undefined

async function copyPublicUrl() {
  if (!landingPage.value) {
    return
  }

  isCopying.value = true

  try {
    await navigator.clipboard.writeText(
      formatLandingPagePublicUrl(landingPage.value.slug, appUrl),
    )
    copied.value = true
    clearTimeout(copiedResetTimeout)
    copiedResetTimeout = setTimeout(() => {
      copied.value = false
    }, 2000)
  }
  catch {
    copied.value = false
  }
  finally {
    isCopying.value = false
  }
}

onUnmounted(() => {
  clearTimeout(copiedResetTimeout)
})

const selectedOffer = ref<OfferListItem | null>(null)
const offerDialogOpen = ref(false)

function openOfferDetails(offer: OfferListItem) {
  selectedOffer.value = offer
  offerDialogOpen.value = true
}

const statusLabel: Record<LandingPageStatus, string> = {
  DRAFT: 'Rascunho',
  PUBLISHED: 'Publicada',
  UNPUBLISHED: 'Despublicada',
}

const activeSnapshotVersion = computed(() => {
  const activeSnapshotId = landingPage.value?.activeSnapshotId
  if (!activeSnapshotId) {
    return null
  }

  return (
    landingPage.value?.snapshots.find(
      snapshot => snapshot.id === activeSnapshotId,
    )?.versionNumber ?? null
  )
})

const publishedVersionLabel = computed(() => {
  if (landingPage.value?.status !== 'PUBLISHED' || activeSnapshotVersion.value === null) {
    return 'Nenhuma'
  }

  return `Versão ${activeSnapshotVersion.value}`
})

const remainingSlotsByOfferId = computed(
  () =>
    new Map((analytics.value?.offers ?? []).map(offer => [offer.id, offer])),
)

function fieldsInOrder(fields: DynamicFormField[]) {
  return [...fields].sort((a, b) => a.order - b.order)
}

function summarizedFields(fields: DynamicFormField[]) {
  return fieldsInOrder(fields).slice(0, 3)
}

function remainingSlotsLabel(offerId: string, maxSlots: number | null) {
  const offer = remainingSlotsByOfferId.value.get(offerId)

  if (maxSlots === null || offer?.remainingSlots === null) {
    return 'Sem limite'
  }

  if (!offer) {
    return '—'
  }

  return String(offer.remainingSlots)
}
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col gap-3">
    <AppBreadcrumb :items="breadcrumbItems" />

    <div
      v-if="error"
      class="rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
    >
      <p>Não foi possível carregar os detalhes da landing page.</p>
      <Button
        class="mt-3"
        variant="outline"
        size="sm"
        @click="refresh()"
      >
        <RotateCcw />
        Tentar novamente
      </Button>
    </div>

    <LandingPagesLandingPageDetailsSkeleton v-else-if="pending" />

    <template v-else-if="landingPage">
      <div class="flex flex-col gap-4 px-4 py-3 sm:flex-row sm:items-start sm:justify-between">
        <div class="flex flex-col gap-1">
          <h1 class="text-2xl font-semibold tracking-tight">
            Detalhes da landing page
          </h1>
          <p class="text-sm text-muted-foreground">
            Consulte as informações, o status e os indicadores desta landing page.
            Use os botões ao lado para editar a página ou abrir as análises, e
            confira abaixo as ofertas e as perguntas de inscrição.
          </p>
        </div>

        <Button
          v-if="isPublished"
          as-child
          variant="outline"
          class="shrink-0"
        >
          <NuxtLink
            :to="`/p/${landingPage.slug}`"
            target="_blank"
          >
            <ExternalLink />
            Página pública
          </NuxtLink>
        </Button>
        <Button
          v-else
          variant="outline"
          class="shrink-0"
          disabled
        >
          <ExternalLink />
          Página pública
        </Button>
      </div>

      <Card
        class="grid gap-4 p-5 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.2fr)] lg:items-stretch"
      >
        <div class="flex flex-col justify-center gap-2">
          <h2 class="text-2xl font-semibold tracking-tight">
            {{ landingPage.title }}
          </h2>
          <div class="flex min-w-0 flex-wrap items-center gap-2">
            <NuxtLink
              v-if="isPublished"
              :to="`/p/${landingPage.slug}`"
              class="w-fit text-sm text-muted-foreground underline-offset-4 hover:underline"
              target="_blank"
            >
              {{ publicPagePath }}
            </NuxtLink>
            <span
              v-else
              class="w-fit text-sm text-muted-foreground"
              :title="landingPage.status === 'UNPUBLISHED' ? 'A página está despublicada' : 'A página ainda não foi publicada'"
            >
              {{ publicPagePath }}
            </span>
            <Button
              type="button"
              variant="ghost"
              :loading="isCopying"
              :aria-label="copied ? 'Endereço copiado' : 'Copiar endereço'"
              @click="copyPublicUrl"
            >
              <Copy v-if="!isCopying" />
              {{ isCopying ? 'Copiando...' : copied ? 'Copiado' : 'Copiar' }}
            </Button>
          </div>
          <p
            v-if="landingPage.description"
            class="whitespace-pre-line text-sm text-muted-foreground"
          >
            {{ landingPage.description }}
          </p>
          <p
            v-else
            class="text-sm text-muted-foreground"
          >
            Sem descrição.
          </p>
        </div>

        <div class="flex items-center justify-center gap-2 lg:grid lg:h-full lg:grid-rows-2">
          <Button
            as-child
            variant="primary"
            size="icon"
            class="size-12 lg:aspect-square lg:h-full lg:w-auto [&_svg:not([class*='size-'])]:size-6"
          >
            <NuxtLink
              :to="`/builder/${landingPage.id}`"
              aria-label="Editar landing page"
              title="Editar landing page"
            >
              <Pencil />
            </NuxtLink>
          </Button>
          <Button
            as-child
            size="icon"
            variant="outline"
            class="size-12 lg:aspect-square lg:h-full lg:w-auto [&_svg:not([class*='size-'])]:size-6"
          >
            <NuxtLink
              :to="`/analytics/${landingPage.id}`"
              aria-label="Análises de desempenho"
              title="Análises de desempenho"
            >
              <BarChart3 />
            </NuxtLink>
          </Button>
        </div>

        <Card class="min-h-full p-3">
          <dl class="grid h-full grid-cols-1 gap-3 text-sm sm:grid-cols-2 2xl:grid-cols-4">
            <AeroGlassCard class="gap-1 px-3 py-2">
              <dt class="text-muted-foreground">
                Versão publicada
              </dt>
              <dd class="font-medium">
                {{ publishedVersionLabel }}
              </dd>
            </AeroGlassCard>
            <AeroGlassCard
              class="gap-1 px-3 py-2"
              :variant="landingPage.status === 'PUBLISHED' ? 'success' : landingPage.status === 'UNPUBLISHED' ? 'destructive' : undefined"
            >
              <dt class="text-muted-foreground">
                Status
              </dt>
              <dd class="font-medium">
                {{ statusLabel[landingPage.status] }}
              </dd>
            </AeroGlassCard>
            <AeroGlassCard class="gap-1 px-3 py-2">
              <dt class="text-muted-foreground">
                Visualizações
              </dt>
              <dd class="font-medium">
                {{ landingPage.totalViews }}
              </dd>
            </AeroGlassCard>
            <AeroGlassCard class="gap-1 px-3 py-2">
              <dt class="text-muted-foreground">
                Atualizada em
              </dt>
              <dd class="font-medium whitespace-nowrap">
                {{ formatDate(landingPage.updatedAt) }}
              </dd>
            </AeroGlassCard>
          </dl>
        </Card>
      </Card>

      <div class="flex justify-end gap-3">
        <ColorPicker
          :color="landingPage.themeConfig.primaryColor"
          :size="30"
          :label="`Cor primária: ${landingPage.themeConfig.primaryColor}`"
          :editable="false"
        />
        <ColorPicker
          :color="landingPage.themeConfig.secondaryColor"
          :size="30"
          :label="`Cor secundária: ${landingPage.themeConfig.secondaryColor}`"
          :editable="false"
        />
        <ColorPicker
          :color="landingPage.themeConfig.textColor"
          :size="30"
          :label="`Cor do texto: ${landingPage.themeConfig.textColor}`"
          :editable="false"
        />
        <ColorPicker
          :color="landingPage.themeConfig.backgroundColor"
          :size="30"
          :label="`Cor de fundo: ${landingPage.themeConfig.backgroundColor}`"
          :editable="false"
        />
      </div>

      <section class="flex min-h-0 flex-1 flex-col gap-3">
        <Card class="flex flex-1 flex-col p-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-lg font-medium">
              Ofertas ({{ landingPage.offers.length }})
            </h2>
            <Button
              as-child
              variant="outline"
            >
              <NuxtLink :to="`/builder/${landingPage.id}`">
                <Plus />
                Adicionar oferta
              </NuxtLink>
            </Button>
          </div>

          <div
            v-if="landingPage.offers.length"
            class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
          >
            <Card
              v-for="offer in landingPage.offers"
              :key="offer.id"
              class="gap-2 p-4"
            >
              <div class="flex items-start justify-between gap-2">
                <p class="font-medium">
                  {{ offer.title }}
                </p>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  class="-mt-1 -mr-1 shrink-0"
                  :aria-label="`Visualizar oferta ${offer.title}`"
                  :title="`Visualizar oferta ${offer.title}`"
                  @click="openOfferDetails(offer)"
                >
                  <Eye />
                </Button>
              </div>
              <p
                v-if="offer.summary"
                class="text-sm text-muted-foreground"
              >
                {{ offer.summary }}
              </p>
              <ul
                v-if="offer.formFieldsSchema.length"
                class="list-disc space-y-1 pl-5 text-sm text-muted-foreground"
              >
                <li
                  v-for="field in summarizedFields(offer.formFieldsSchema)"
                  :key="field.id"
                >
                  {{ field.label }}
                </li>
                <li v-if="offer.formFieldsSchema.length > 3">
                  +{{ offer.formFieldsSchema.length - 3 }} perguntas
                </li>
              </ul>
              <p
                v-else
                class="text-sm text-muted-foreground"
              >
                Nenhuma pergunta.
              </p>
              <p class="mt-auto flex items-center gap-2 pt-2 text-sm font-medium">
                Vagas restantes:
                <Skeleton
                  v-if="analyticsPending && !analytics"
                  class="h-4 w-8"
                />
                <template v-else>
                  {{ remainingSlotsLabel(offer.id, offer.maxSlots) }}
                </template>
              </p>
            </Card>
          </div>
          <div
            v-else
            class="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-10 text-center"
          >
            <div
              class="flex size-14 items-center justify-center rounded-full border border-white/10 bg-white/4 text-zinc-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
              aria-hidden="true"
            >
              <PackageOpen class="size-7" />
            </div>
            <div class="flex max-w-md flex-col gap-2">
              <h3 class="text-lg font-medium">
                Nenhuma oferta cadastrada
              </h3>
              <p class="text-sm text-muted-foreground">
                Esta landing page ainda não tem ofertas. Cada oferta reúne as perguntas que o participante responde no formulário.
              </p>
              <p class="text-sm text-muted-foreground">
                Para começar, crie a primeira oferta no builder. Você também pode usar o botão “Adicionar oferta” no topo deste card.
              </p>
            </div>
            <Button
              as-child
              variant="outline"
            >
              <NuxtLink :to="`/builder/${landingPage.id}`">
                <Plus />
                Criar oferta no builder
              </NuxtLink>
            </Button>
          </div>
        </Card>
      </section>

      <Dialog v-model:open="offerDialogOpen">
        <DialogContent class="max-h-[85svh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {{ selectedOffer?.title }}
            </DialogTitle>
            <DialogDescription>
              {{ selectedOffer?.summary || 'Sem resumo.' }}
            </DialogDescription>
          </DialogHeader>

          <dl
            v-if="selectedOffer"
            class="grid gap-3 text-sm sm:grid-cols-2"
          >
            <div class="flex flex-col gap-1">
              <dt class="text-muted-foreground">
                Local ou formato
              </dt>
              <dd>
                {{ selectedOffer.locationOrFormat || 'Não informado' }}
              </dd>
            </div>
            <div class="flex flex-col gap-1">
              <dt class="text-muted-foreground">
                Vagas
              </dt>
              <dd>
                {{ selectedOffer.maxSlots === null ? 'Sem limite' : selectedOffer.maxSlots }}
              </dd>
            </div>
            <div class="flex flex-col gap-1">
              <dt class="text-muted-foreground">
                Vagas restantes
              </dt>
              <dd>
                <Skeleton
                  v-if="analyticsPending && !analytics"
                  class="h-4 w-8"
                />
                <template v-else>
                  {{ remainingSlotsLabel(selectedOffer.id, selectedOffer.maxSlots) }}
                </template>
              </dd>
            </div>
          </dl>

          <div
            v-if="selectedOffer"
            class="flex flex-col gap-2"
          >
            <h3 class="text-sm font-medium">
              Perguntas
            </h3>
            <ul
              v-if="selectedOffer.formFieldsSchema.length"
              class="flex flex-col gap-2"
            >
              <li
                v-for="field in fieldsInOrder(selectedOffer.formFieldsSchema)"
                :key="field.id"
                class="rounded-md border border-white/10 px-3 py-2 text-sm"
              >
                <p class="font-medium">
                  {{ field.label }}
                  <span
                    v-if="field.required"
                    class="text-destructive"
                  >*</span>
                </p>
                <p
                  v-if="field.options?.length"
                  class="text-muted-foreground"
                >
                  Opções: {{ field.options.join(', ') }}
                </p>
              </li>
            </ul>
            <p
              v-else
              class="text-sm text-muted-foreground"
            >
              Nenhuma pergunta.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </template>

    <p
      v-else
      class="text-sm text-muted-foreground"
    >
      Landing page não encontrada.
    </p>
  </div>
</template>
