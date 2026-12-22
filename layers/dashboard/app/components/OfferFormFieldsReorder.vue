<script setup lang="ts">
import { GripVertical, Save, Undo2 } from '@lucide/vue'
import { VueDraggable } from 'vue-draggable-plus'
import type { ApiSuccess } from '#shared/types/api'
import type { DynamicFormField } from '#shared/types/form-fields'
import type { OfferListItem, ReorderOfferFormFieldsResponse } from '#shared/types/offers'

const props = defineProps<{
  landingPageId: string
  offer: OfferListItem
}>()

const emit = defineEmits<{
  saved: []
}>()

const draftFields = ref<DynamicFormField[]>([])
const saving = ref(false)
const saveError = ref<string | null>(null)
const saveSuccess = ref(false)

const sortedSourceFields = computed(() =>
  [...props.offer.formFieldsSchema].sort((a, b) => a.order - b.order),
)

const sourceSignature = computed(() =>
  sortedSourceFields.value.map(field => field.id).join('|'),
)

const draftSignature = computed(() =>
  draftFields.value.map(field => field.id).join('|'),
)

const isDirty = computed(() => draftSignature.value !== sourceSignature.value)

watch(
  sortedSourceFields,
  (fields) => {
    draftFields.value = fields.map(field => ({ ...field }))
    saveError.value = null
    saveSuccess.value = false
  },
  { immediate: true },
)

async function saveOrder() {
  if (!isDirty.value || saving.value) {
    return
  }

  saving.value = true
  saveError.value = null
  saveSuccess.value = false

  try {
    await $fetch<ApiSuccess<ReorderOfferFormFieldsResponse>>(
      `/api/landing-pages/${props.landingPageId}/offers/${props.offer.id}/form-fields/reorder`,
      {
        method: 'PATCH',
        body: {
          fieldIds: draftFields.value.map(field => field.id),
        },
      },
    )

    saveSuccess.value = true
    emit('saved')
  }
  catch {
    saveError.value = 'Não foi possível salvar a nova ordem. Tente novamente.'
  }
  finally {
    saving.value = false
  }
}

function resetOrder() {
  draftFields.value = sortedSourceFields.value.map(field => ({ ...field }))
  saveError.value = null
  saveSuccess.value = false
}
</script>

<template>
  <section class="flex flex-col gap-4 rounded-xl border border-border/80 bg-linear-to-b from-background to-muted/20 p-4 shadow-sm">
    <div class="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
          Form builder · preview
        </p>
        <h2 class="text-lg font-semibold tracking-tight">
          Ordenar perguntas
        </h2>
        <p class="mt-1 max-w-xl text-sm text-muted-foreground">
          Arraste as perguntas da oferta
          <span class="font-medium text-foreground">{{ offer.title }}</span>.
          A API só é chamada quando você clicar em salvar.
        </p>
      </div>

      <div class="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          :disabled="!isDirty || saving"
          @click="resetOrder"
        >
          <Undo2 />
          Desfazer
        </Button>
        <Button
          size="sm"
          :loading="saving"
          :disabled="!isDirty"
          @click="saveOrder"
        >
          <Save v-if="!saving" />
          {{ saving ? 'Salvando...' : 'Salvar ordem' }}
        </Button>
      </div>
    </div>

    <ClientOnly>
      <VueDraggable
        v-model="draftFields"
        class="flex flex-col gap-2"
        :animation="180"
        handle=".drag-handle"
        ghost-class="opacity-40"
        chosen-class="is-dragging"
      >
        <div
          v-for="(field, index) in draftFields"
          :key="field.id"
          class="group flex items-center gap-3 rounded-lg border bg-background/90 px-3 py-3 transition-colors hover:border-primary/40"
        >
          <button
            type="button"
            class="drag-handle cursor-grab touch-none rounded-md p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground active:cursor-grabbing"
            aria-label="Arrastar pergunta"
          >
            <GripVertical class="size-4" />
          </button>

          <span class="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
            {{ index + 1 }}
          </span>

          <div class="min-w-0 flex-1">
            <p class="truncate font-medium">
              {{ field.label }}
            </p>
            <p class="text-xs text-muted-foreground">
              {{ field.type }}
              <span v-if="field.required">· obrigatório</span>
            </p>
          </div>
        </div>
      </VueDraggable>

      <template #fallback>
        <p class="text-sm text-muted-foreground">
          Carregando lista interativa…
        </p>
      </template>
    </ClientOnly>

    <p
      v-if="isDirty"
      class="text-xs text-amber-700 dark:text-amber-400"
    >
      Ordem alterada localmente — ainda não foi salva no servidor.
    </p>
    <p
      v-else-if="saveSuccess"
      class="text-xs text-emerald-700 dark:text-emerald-400"
    >
      Ordem salva com sucesso.
    </p>
    <p
      v-if="saveError"
      class="text-xs text-destructive"
    >
      {{ saveError }}
    </p>
  </section>
</template>

<style scoped>
:deep(.is-dragging) {
  box-shadow: 0 0 0 2px color-mix(in oklch, var(--primary) 30%, transparent);
}
</style>
