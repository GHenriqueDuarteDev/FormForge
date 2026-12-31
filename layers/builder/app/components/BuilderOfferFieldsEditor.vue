<script setup lang="ts">
import { Pencil, Plus, Trash2 } from '@lucide/vue'
import type { DynamicFormField } from '#shared/types/form-fields'
import type { OfferListItem } from '#shared/types/offers'

const props = defineProps<{
  landingPageId: string
  offer: OfferListItem
}>()

const emit = defineEmits<{
  changed: []
}>()

const {
  pending: saving,
  errorMessage: saveError,
  updateOffer: updateOnSave,
} = useOfferMutations()
const {
  pending: deleting,
  errorMessage: deleteError,
  updateOffer: updateOnDelete,
} = useOfferMutations()

const sheetOpen = ref(false)
const editingField = ref<DynamicFormField | null>(null)
const deleteDialogOpen = ref(false)
const fieldToDelete = ref<DynamicFormField | null>(null)

const sortedFields = computed(() =>
  [...props.offer.formFieldsSchema].sort((a, b) => a.order - b.order),
)

function openFieldSheet(field: DynamicFormField | null) {
  editingField.value = field
  sheetOpen.value = true
}

function openDeleteDialog(field: DynamicFormField) {
  fieldToDelete.value = field
  deleteDialogOpen.value = true
}

function toOrderedFields(fields: DynamicFormField[]) {
  return fields.map((field, index) => ({ ...field, order: index }))
}

async function onFieldSubmit(field: DynamicFormField) {
  const isExisting = sortedFields.value.some(
    current => current.id === field.id,
  )
  const fields = isExisting
    ? sortedFields.value.map(current =>
        current.id === field.id ? field : current,
      )
    : [...sortedFields.value, field]

  const saved = await updateOnSave(props.landingPageId, props.offer.id, {
    formFieldsSchema: toOrderedFields(fields),
  })
  if (!saved) {
    return
  }

  sheetOpen.value = false
  emit('changed')
}

async function onDeleteConfirm() {
  const field = fieldToDelete.value
  if (!field) {
    return
  }

  const fields = sortedFields.value.filter(
    current => current.id !== field.id,
  )
  const deleted = await updateOnDelete(props.landingPageId, props.offer.id, {
    formFieldsSchema: toOrderedFields(fields),
  })
  deleteDialogOpen.value = false

  if (deleted) {
    emit('changed')
  }
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <p
      v-if="sortedFields.length === 0"
      class="rounded-lg border border-dashed p-3 text-sm text-muted-foreground"
    >
      Esta oferta ainda não tem perguntas.
    </p>

    <ul
      v-else
      class="flex flex-col gap-2"
    >
      <li
        v-for="field in sortedFields"
        :key="field.id"
        class="flex items-center gap-1 rounded-lg border px-3 py-2"
      >
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-medium">
            {{ field.label }}
          </p>
          <p class="text-xs text-muted-foreground">
            {{ FIELD_TYPE_LABELS[field.type] }}
            <span v-if="field.required">· obrigatória</span>
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Editar pergunta"
          @click="openFieldSheet(field)"
        >
          <Pencil />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Excluir pergunta"
          @click="openDeleteDialog(field)"
        >
          <Trash2 />
        </Button>
      </li>
    </ul>

    <p
      v-if="deleteError"
      class="text-xs text-destructive"
    >
      {{ deleteError }}
    </p>

    <Button
      variant="outline"
      
      @click="openFieldSheet(null)"
    >
      <Plus />
      Adicionar pergunta
    </Button>

    <BuilderFormTemplatePicker
      :landing-page-id="landingPageId"
      :offer-id="offer.id"
      @applied="emit('changed')"
    />

    <BuilderFieldSheet
      v-model:open="sheetOpen"
      :field="editingField"
      :loading="saving"
      :error-message="saveError"
      @submit="onFieldSubmit"
    />

    <ConfirmActionDialog
      v-model:open="deleteDialogOpen"
      :icon="Trash2"
      title="Excluir pergunta?"
      :description="`A pergunta “${fieldToDelete?.label ?? ''}” será removida desta oferta.`"
      :confirm-label="deleting ? 'Excluindo...' : 'Excluir'"
      confirm-variant="destructive"
      :loading="deleting"
      @confirm="onDeleteConfirm"
    />
  </div>
</template>
