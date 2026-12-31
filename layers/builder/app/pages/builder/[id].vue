<script setup lang="ts">
import { UpdateLandingPageBodySchema } from '#shared/schemas/landing-page.schema'
import { EyeOff, Globe, RotateCcw, Save, Undo2 } from '@lucide/vue'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const route = useRoute()
const { landingPage, pending, error, refresh } = await useLandingPage(
  () => route.params.id as string,
)

const builderDraft = useBuilderDraftStore()
const { isDirty, selectedOfferId } = storeToRefs(builderDraft)
const {
  pending: saving,
  errorMessage,
  updateLandingPage,
} = useUpdateLandingPage()
const saveError = ref<string | null>(null)

const {
  pending: publicationPending,
  errorMessage: publicationError,
  publish,
  unpublish,
} = useLandingPagePublication()

const confirmOpen = ref(false)

const isPublished = computed(() => landingPage.value?.status === 'PUBLISHED')

const breadcrumbItems = computed(() =>
  buildLandingPageBreadcrumb({
    landingPageId: route.params.id as string,
    title: landingPage.value?.title,
    section: 'builder',
  }),
)

const confirmTitle = computed(() =>
  isPublished.value ? 'Despublicar página?' : 'Publicar página?',
)

const confirmDescription = computed(() =>
  isPublished.value
    ? 'A página sai do ar e o link público deixa de abrir.'
    : 'A página fica online e a URL pública passa a funcionar.',
)

const confirmIcon = computed(() => (isPublished.value ? EyeOff : Globe))

const confirmLabel = computed(() => {
  if (publicationPending.value) {
    return isPublished.value ? 'Despublicando...' : 'Publicando...'
  }

  return isPublished.value ? 'Despublicar' : 'Publicar'
})

async function onConfirmPublication() {
  if (!landingPage.value) {
    return
  }

  const publishing = !isPublished.value
  const landingPageId = landingPage.value.id

  const succeeded = publishing
    ? await publish(landingPageId)
    : await unpublish(landingPageId)

  confirmOpen.value = false

  if (!succeeded) {
    if (publishing) {
      showErrorToast(
        publicationError.value || 'Não foi possível publicar a página.',
      )
    }

    return
  }

  if (publishing) {
    showSuccessToast('Página publicada.')
    await Promise.all([
      refreshNuxtData(`landing-page-details-${landingPageId}`),
      refreshNuxtData('landing-pages-list'),
    ])
    await navigateTo(`/landing-pages/${landingPageId}`)
    return
  }

  await refresh()
}

const selectedOffer = computed(
  () =>
    landingPage.value?.offers.find(
      offer => offer.id === selectedOfferId.value,
    ) ?? null,
)

watch(
  landingPage,
  (value) => {
    if (value) {
      builderDraft.load(value)
    }
  },
  { immediate: true },
)

onMounted(() => {
  builderDraft.restoreFromStorage()
})

async function onSave() {
  saveError.value = null

  const landingPageId = landingPage.value?.id
  if (!landingPageId) {
    return
  }

  const parsed = UpdateLandingPageBodySchema.safeParse(builderDraft.changes)
  if (!parsed.success) {
    saveError.value = getFirstIssueMessage(parsed.error)
    return
  }

  const saved = await updateLandingPage(landingPageId, parsed.data)
  if (!saved) {
    saveError.value = errorMessage.value
    return
  }

  await refresh()
  builderDraft.discardChanges()
}

function onDiscard() {
  saveError.value = null
  builderDraft.discardChanges()
}
</script>

<template>
  <div class="flex flex-col gap-6">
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

    <div
      v-else-if="pending && !landingPage"
      class="text-sm text-muted-foreground"
    >
      Carregando detalhes...
    </div>

    <template v-else-if="landingPage">
      <header
        class="flex flex-col gap-4 px-4 py-3 md:flex-row md:items-end md:justify-between"
      >
        <div class="flex max-w-2xl flex-col gap-1">
          <h1 class="text-2xl font-semibold tracking-tight">
            Edição/Construção Landing page
          </h1>
          <p class="text-sm text-muted-foreground">
            Título, endereço, descrição e cores ficam em rascunho neste
            navegador até você salvar. Ofertas e perguntas são salvas na hora.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <span
            v-if="isDirty"
            class="text-xs text-amber-600 dark:text-amber-400"
          >
            Alterações não salvas
          </span>
          <Button
            variant="outline"
            :loading="publicationPending"
            :disabled="isDirty"
            :title="
              isDirty ? 'Salve as alterações antes de publicar' : undefined
            "
            @click="confirmOpen = true"
          >
            <template v-if="!publicationPending">
              <EyeOff v-if="isPublished" />
              <Globe v-else />
            </template>
            {{
              publicationPending
                ? isPublished
                  ? "Despublicando..."
                  : "Publicando..."
                : isPublished
                  ? "Despublicar"
                  : "Publicar"
            }}
          </Button>
          <Button
            variant="ghost"
            :disabled="!isDirty || saving"
            @click="onDiscard"
          >
            <Undo2 />
            Descartar
          </Button>
          <Button
            variant="primary"
            :loading="saving"
            :disabled="!isDirty"
            @click="onSave"
          >
            <Save v-if="!saving" />
            {{ saving ? "Salvando..." : "Salvar alterações" }}
          </Button>
        </div>
      </header>

      <p
        v-if="saveError || publicationError"
        class="text-sm text-destructive"
      >
        {{ saveError || publicationError }}
      </p>

      <ConfirmActionDialog
        v-model:open="confirmOpen"
        :title="confirmTitle"
        :description="confirmDescription"
        :icon="confirmIcon"
        :confirm-label="confirmLabel"
        :loading="publicationPending"
        @confirm="onConfirmPublication"
      />

      <div class="grid gap-6 xl:grid-cols-[29rem_minmax(0,1fr)_29rem]">
        <aside class="flex flex-col gap-6">
          <BuilderContentPanel />
          <BuilderOfferList
            :landing-page-id="landingPage.id"
            :offers="landingPage.offers"
            @changed="refresh()"
          />
        </aside>

        <BuilderPreviewPanel
          :status="landingPage.status"
          :offers="landingPage.offers"
        />

        <aside class="flex flex-col gap-6">
          <BuilderStylePanel />
          <BuilderQuestionsPanel
            :landing-page-id="landingPage.id"
            :offer="selectedOffer"
            @changed="refresh()"
          />
        </aside>
      </div>
    </template>

    <p
      v-else
      class="text-sm text-muted-foreground"
    >
      Landing page não encontrada.
    </p>
  </div>
</template>
