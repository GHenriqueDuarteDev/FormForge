<script setup lang="ts">
import { UpdateLandingPageBodySchema } from '#shared/schemas/landing-page.schema'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
  breadcrumb: {
    title: 'Edição',
  },
})

const route = useRoute()
const { landingPage, pending, error, refresh } = await useLandingPage(() => route.params.id as string)

const builderDraft = useBuilderDraftStore()
const { isDirty, selectedOfferId } = storeToRefs(builderDraft)
const { pending: saving, errorMessage, updateLandingPage } = useUpdateLandingPage()
const saveError = ref<string | null>(null)

const selectedOffer = computed(() =>
  landingPage.value?.offers.find(offer => offer.id === selectedOfferId.value) ?? null,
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
      <header class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div class="max-w-2xl">
          <h1 class="text-2xl font-semibold tracking-tight">
            Construção da página
          </h1>
          <p class="mt-1 text-sm text-muted-foreground">
            Título, endereço, descrição e cores ficam em rascunho neste navegador até você salvar.
            Ofertas e perguntas são salvas na hora.
          </p>
        </div>

        <div class="flex items-center gap-2">
          <span
            v-if="isDirty"
            class="text-xs text-amber-600 dark:text-amber-400"
          >
            Alterações não salvas
          </span>
          <Button
            variant="outline"
            :disabled="!isDirty || saving"
            @click="onDiscard"
          >
            Descartar
          </Button>
          <Button
            :loading="saving"
            :disabled="!isDirty"
            @click="onSave"
          >
            {{ saving ? 'Salvando...' : 'Salvar alterações' }}
          </Button>
        </div>
      </header>

      <p
        v-if="saveError"
        class="text-sm text-destructive"
      >
        {{ saveError }}
      </p>

      <div class="grid gap-6 xl:grid-cols-[17rem_minmax(0,1fr)_23rem]">
        <aside class="flex flex-col gap-6">
          <BuilderContentPanel />
          <BuilderOfferList
            :landing-page-id="landingPage.id"
            :offers="landingPage.offers"
            @changed="refresh()"
          />
        </aside>

        <BuilderPreviewPanel
          :landing-page-id="landingPage.id"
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
