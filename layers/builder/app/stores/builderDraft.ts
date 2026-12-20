import { z } from 'zod'
import { DEFAULT_THEME_CONFIG, THEME_COLOR_KEYS } from '#shared/constants/theme-config'
import { ThemeConfigSchema } from '#shared/schemas/landing-page.schema'
import type { UpdateLandingPageBody } from '#shared/schemas/landing-page.schema'
import type { LandingPageListItemDetails } from '#shared/types/landing-page'

const LandingPageDraftSchema = z.object({
  title: z.string(),
  slug: z.string(),
  description: z.string(),
  themeConfig: ThemeConfigSchema,
})

export type LandingPageDraft = z.infer<typeof LandingPageDraftSchema>

function createEmptyDraft(): LandingPageDraft {
  return {
    title: '',
    slug: '',
    description: '',
    themeConfig: { ...DEFAULT_THEME_CONFIG },
  }
}

function toDraft(landingPage: LandingPageListItemDetails): LandingPageDraft {
  return {
    title: landingPage.title,
    slug: landingPage.slug,
    description: landingPage.description ?? '',
    themeConfig: { ...DEFAULT_THEME_CONFIG, ...landingPage.themeConfig },
  }
}

function copyDraft(draft: LandingPageDraft): LandingPageDraft {
  return { ...draft, themeConfig: { ...draft.themeConfig } }
}

function storageKey(landingPageId: string) {
  return `formforge:builder-draft:${landingPageId}`
}

function readStoredDraft(landingPageId: string): LandingPageDraft | null {
  const raw = localStorage.getItem(storageKey(landingPageId))

  if (!raw) {
    return null
  }

  try {
    const result = LandingPageDraftSchema.safeParse(JSON.parse(raw))
    if (result.success) {
      return result.data
    }
  }
  catch (error) {
    console.warn('[builderDraft] Rascunho ilegível no LocalStorage, descartado.', error)
  }

  localStorage.removeItem(storageKey(landingPageId))
  return null
}

/**
 * Edições cumulativas da landing page: tudo que vai no mesmo body do
 * PATCH /api/landing-pages/:id. Ofertas e perguntas ficam de fora porque
 * cada ação delas já persiste na própria rota.
 */
export const useBuilderDraftStore = defineStore('builderDraft', () => {
  const landingPageId = ref<string | null>(null)
  const savedDraft = ref<LandingPageDraft>(createEmptyDraft())
  const draft = ref<LandingPageDraft>(createEmptyDraft())
  const selectedOfferId = ref<string | null>(null)
  // O LocalStorage só é lido no cliente, depois da hidratação; até lá não
  // podemos gravar, senão o rascunho do servidor apagaria o salvo localmente.
  const storageReady = ref(false)

  const changes = computed<UpdateLandingPageBody>(() => {
    const body: UpdateLandingPageBody = {}

    if (draft.value.title !== savedDraft.value.title) {
      body.title = draft.value.title
    }
    if (draft.value.slug !== savedDraft.value.slug) {
      body.slug = draft.value.slug
    }
    if (draft.value.description !== savedDraft.value.description) {
      body.description = draft.value.description
    }

    const themeChanged = THEME_COLOR_KEYS.some(
      key => draft.value.themeConfig[key] !== savedDraft.value.themeConfig[key],
    )
    if (themeChanged) {
      body.themeConfig = { ...draft.value.themeConfig }
    }

    return body
  })

  const isDirty = computed(() => Object.keys(changes.value).length > 0)

  function load(landingPage: LandingPageListItemDetails) {
    const isSamePage = landingPageId.value === landingPage.id
    const keepDraft = isSamePage && isDirty.value

    if (!isSamePage) {
      selectedOfferId.value = null
      storageReady.value = false
    }

    landingPageId.value = landingPage.id
    savedDraft.value = toDraft(landingPage)

    if (!keepDraft) {
      draft.value = copyDraft(savedDraft.value)
    }
  }

  function restoreFromStorage() {
    if (!landingPageId.value) {
      return
    }

    const storedDraft = readStoredDraft(landingPageId.value)
    if (storedDraft) {
      draft.value = storedDraft
    }

    storageReady.value = true
  }

  function discardChanges() {
    draft.value = copyDraft(savedDraft.value)
  }

  function selectOffer(offerId: string | null) {
    selectedOfferId.value = offerId
  }

  watch(
    draft,
    () => {
      if (!import.meta.client || !storageReady.value || !landingPageId.value) {
        return
      }

      if (isDirty.value) {
        localStorage.setItem(storageKey(landingPageId.value), JSON.stringify(draft.value))
        return
      }

      localStorage.removeItem(storageKey(landingPageId.value))
    },
    { deep: true },
  )

  return {
    landingPageId,
    savedDraft,
    draft,
    selectedOfferId,
    storageReady,
    changes,
    isDirty,
    load,
    restoreFromStorage,
    discardChanges,
    selectOffer,
  }
})
