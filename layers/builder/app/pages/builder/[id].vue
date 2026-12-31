<script setup lang="ts">
import { UpdateLandingPageBodySchema } from '#shared/schemas/landing-page.schema'
import { EyeOff, Globe, RotateCcw, Save, Undo2 } from '@lucide/vue'
import type { PublishChecklistItem } from '../../utils/publish-checklist'
import {
  buildPublishChecklist,
  canPublishLandingPage,
} from '../../utils/publish-checklist'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const route = useRoute()
const { landingPage, pending, error, refresh } = await useLandingPage(
  () => route.params.id as string,
)
const { data: account } = await useFetch<{
  data: {
    user: {
      institutionName: string | null
    }
  }
}>('/api/auth/me')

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
const leaveConfirmOpen = ref(false)
const offerListRef = ref<{ openCreateSheet: () => void } | null>(null)
let resolveLeave: ((allow: boolean) => void) | null = null
let allowLeave = false

const isPublished = computed(() => landingPage.value?.status === 'PUBLISHED')

const breadcrumbItems = computed(() =>
  buildLandingPageBreadcrumb({
    landingPageId: route.params.id as string,
    title: landingPage.value?.title,
    section: 'builder',
  }),
)

const publishChecklist = computed(() =>
  buildPublishChecklist({
    isDirty: isDirty.value,
    offers: landingPage.value?.offers ?? [],
    institutionName: account.value?.data.user.institutionName,
  }),
)

const canPublish = computed(() => canPublishLandingPage(publishChecklist.value))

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

const publicationDisabled = computed(() => {
  if (isPublished.value) {
    return isDirty.value
  }

  return !canPublish.value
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
    allowLeave = true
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

function onBeforeUnload(event: BeforeUnloadEvent) {
  if (!isDirty.value || allowLeave) {
    return
  }

  event.preventDefault()
  event.returnValue = ''
}

onMounted(() => {
  builderDraft.restoreFromStorage()
  window.addEventListener('beforeunload', onBeforeUnload)
})

onUnmounted(() => {
  window.removeEventListener('beforeunload', onBeforeUnload)
})

onBeforeRouteLeave(() => {
  if (!isDirty.value || allowLeave) {
    return true
  }

  leaveConfirmOpen.value = true

  return new Promise<boolean>((resolve) => {
    resolveLeave = resolve
  })
})

function finishLeave(allow: boolean) {
  leaveConfirmOpen.value = false
  const resolve = resolveLeave
  resolveLeave = null
  resolve?.(allow)
}

function onLeaveConfirm() {
  allowLeave = true
  finishLeave(true)
}

function onLeaveCancel() {
  finishLeave(false)
}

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

async function onChecklistSelect(item: PublishChecklistItem) {
  if (item.done) {
    return
  }

  if (item.id === 'saved') {
    document.getElementById('builder-save-button')?.focus()
    return
  }

  if (item.id === 'offers') {
    offerListRef.value?.openCreateSheet()
    return
  }

  if (item.id === 'fields' && item.offerId) {
    builderDraft.selectOffer(item.offerId)
    return
  }

  if (item.id === 'institution') {
    await navigateTo('/account')
  }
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

    <BuilderPageSkeleton v-else-if="pending && !landingPage" />

    <template v-else-if="landingPage">
      <header
        class="flex flex-col gap-4 px-4 py-3 md:flex-row md:items-end md:justify-between"
      >
        <div class="flex max-w-2xl flex-col gap-1">
          <h1 class="text-2xl font-semibold tracking-tight">
            Edição/Construção Landing page
          </h1>
          <p
            class="text-sm"
            :class="isDirty ? 'text-amber-400' : 'text-muted-foreground'"
          >
            {{ isDirty ? 'Alterações não salvas' : 'Alterações salvas' }}
          </p>
          <p class="text-sm text-muted-foreground">
            Ofertas e perguntas salvam na hora. Título, endereço, descrição e
            cores pedem Salvar alterações.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            :loading="publicationPending"
            :disabled="publicationDisabled"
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
            id="builder-save-button"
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

      <ConfirmActionDialog
        v-model:open="leaveConfirmOpen"
        title="Sair sem salvar?"
        description="Há alterações não salvas. Elas ficam neste navegador, mas ainda não foram gravadas na página."
        confirm-label="Sair"
        @confirm="onLeaveConfirm"
        @cancel="onLeaveCancel"
      />

      <BuilderPublishChecklist
        v-if="!isPublished"
        :items="publishChecklist"
        @select="onChecklistSelect"
      />

      <div class="grid gap-6 xl:grid-cols-[29rem_minmax(0,1fr)_29rem]">
        <aside class="flex flex-col gap-6">
          <BuilderContentPanel />
          <BuilderOfferList
            ref="offerListRef"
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
