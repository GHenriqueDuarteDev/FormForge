<script setup lang="ts">
import { Pencil, Plus, RotateCcw, Save, Trash2 } from '@lucide/vue'
import type { ApiSuccess } from '#shared/types/api'
import type { DynamicFormField } from '#shared/types/form-fields'
import type {
  CreateFormTemplateResponse,
  FormTemplateListItem,
  UpdateFormTemplateResponse,
} from '#shared/types/form-templates'
import { CreateFormTemplateBodySchema } from '#shared/schemas/form-templates.schema'

const { formTemplates, pending, error, refresh } = await useFormTemplates()

const editorOpen = ref(false)
const editingTemplate = ref<FormTemplateListItem | null>(null)
const templateName = ref('')
const templateFields = ref<DynamicFormField[]>([])
const formError = ref<string | null>(null)
const saving = ref(false)

const fieldSheetOpen = ref(false)
const editingField = ref<DynamicFormField | null>(null)

const deleteDialogOpen = ref(false)
const templateToDelete = ref<FormTemplateListItem | null>(null)
const deleting = ref(false)
const deleteError = ref<string | null>(null)

const sortedFields = computed(() =>
  [...templateFields.value].sort((a, b) => a.order - b.order),
)

function openCreate() {
  editingTemplate.value = null
  templateName.value = ''
  templateFields.value = []
  formError.value = null
  editorOpen.value = true
}

function openEdit(template: FormTemplateListItem) {
  editingTemplate.value = template
  templateName.value = template.name
  templateFields.value = template.fields.map(field => ({ ...field }))
  formError.value = null
  editorOpen.value = true
}

function openFieldSheet(field: DynamicFormField | null) {
  editingField.value = field
  fieldSheetOpen.value = true
}

function onFieldSubmit(field: DynamicFormField) {
  const exists = templateFields.value.some(current => current.id === field.id)
  const fields = exists
    ? templateFields.value.map(current => current.id === field.id ? field : current)
    : [...templateFields.value, field]

  templateFields.value = fields.map((current, index) => ({ ...current, order: index }))
  fieldSheetOpen.value = false
}

function removeField(fieldId: string) {
  templateFields.value = templateFields.value
    .filter(field => field.id !== fieldId)
    .map((field, index) => ({ ...field, order: index }))
}

function onEditorOpenChange(value: boolean) {
  if (saving.value && !value) {
    return
  }

  editorOpen.value = value
}

async function saveTemplate() {
  formError.value = null

  const fields = sortedFields.value.map((field, index) => ({ ...field, order: index }))
  const parsed = CreateFormTemplateBodySchema.safeParse({
    name: templateName.value,
    fields,
  })

  if (!parsed.success) {
    formError.value = getFirstIssueMessage(parsed.error)
    return
  }

  saving.value = true

  try {
    if (editingTemplate.value) {
      await $fetch<ApiSuccess<UpdateFormTemplateResponse>>(
        `/api/form-templates/${editingTemplate.value.id}`,
        {
          method: 'PATCH',
          body: parsed.data,
        },
      )
    }
    else {
      await $fetch<ApiSuccess<CreateFormTemplateResponse>>('/api/form-templates', {
        method: 'POST',
        body: parsed.data,
      })
    }

    editorOpen.value = false
    await refresh()
  }
  catch (error) {
    formError.value = getFetchErrorMessage(error, 'Não foi possível salvar o formulário.')
  }
  finally {
    saving.value = false
  }
}

function openDelete(template: FormTemplateListItem) {
  templateToDelete.value = template
  deleteError.value = null
  deleteDialogOpen.value = true
}

async function confirmDelete() {
  const template = templateToDelete.value
  if (!template) {
    return
  }

  deleting.value = true
  deleteError.value = null

  try {
    await $fetch(`/api/form-templates/${template.id}`, { method: 'DELETE' })
    deleteDialogOpen.value = false
    await refresh()
  }
  catch (error) {
    deleteError.value = getFetchErrorMessage(error, 'Não foi possível excluir o formulário.')
  }
  finally {
    deleting.value = false
  }
}
</script>

<template>
  <Card class="gap-4 p-4">
    <div class="flex items-center justify-between gap-2">
      <h2 class="text-lg font-medium">
        Seus formulários salvos
      </h2>
      <Button
        variant="outline"
        
        @click="openCreate"
      >
        <Plus />
        Novo
      </Button>
    </div>

    <div
      v-if="error"
      class="text-sm text-destructive"
    >
      <p>Não foi possível carregar os formulários salvos.</p>
      <Button
        class="mt-2"
        variant="outline"
        
        @click="refresh()"
      >
        <RotateCcw />
        Tentar novamente
      </Button>
    </div>

    <p
      v-else-if="pending"
      class="text-sm text-muted-foreground"
    >
      Carregando formulários...
    </p>

    <p
      v-else-if="formTemplates.length === 0"
      class="rounded-lg border border-dashed p-3 text-sm text-muted-foreground"
    >
      Nenhum formulário salvo ainda.
    </p>

    <ul
      v-else
      class="flex flex-col gap-2"
    >
      <li
        v-for="template in formTemplates"
        :key="template.id"
        class="flex items-center gap-2 rounded-lg border px-3 py-2"
      >
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-medium">
            {{ template.name }}
          </p>
          <p class="text-xs text-muted-foreground">
            {{ template.fields.length }}
            {{ template.fields.length === 1 ? 'pergunta' : 'perguntas' }}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          :aria-label="`Editar formulário ${template.name}`"
          @click="openEdit(template)"
        >
          <Pencil />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          :aria-label="`Excluir formulário ${template.name}`"
          @click="openDelete(template)"
        >
          <Trash2 />
        </Button>
      </li>
    </ul>

    <p
      v-if="deleteError"
      class="text-sm text-destructive"
    >
      {{ deleteError }}
    </p>

    <Sheet
      :open="editorOpen"
      @update:open="onEditorOpenChange"
    >
      <SheetContent class="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>
            {{ editingTemplate ? 'Editar formulário salvo' : 'Novo formulário salvo' }}
          </SheetTitle>
          <SheetDescription>
            O formulário pode ser aplicado às ofertas no builder.
          </SheetDescription>
        </SheetHeader>

        <form
          class="flex flex-1 flex-col gap-4 px-4"
          @submit.prevent="saveTemplate"
        >
          <div class="flex flex-col gap-2">
            <Label for="template-name">Nome do formulário</Label>
            <Input
              id="template-name"
              v-model="templateName"
              :disabled="saving"
              placeholder="Ex.: Inscrição padrão"
            />
          </div>

          <div class="flex flex-col gap-2">
            <p class="text-sm font-medium">
              Perguntas
            </p>
            <p
              v-if="sortedFields.length === 0"
              class="rounded-lg border border-dashed p-3 text-sm text-muted-foreground"
            >
              Adicione ao menos uma pergunta.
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
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Editar pergunta"
                  @click="openFieldSheet(field)"
                >
                  <Pencil />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Excluir pergunta"
                  @click="removeField(field.id)"
                >
                  <Trash2 />
                </Button>
              </li>
            </ul>
            <Button
              type="button"
              variant="outline"
              
              @click="openFieldSheet(null)"
            >
              <Plus />
              Adicionar pergunta
            </Button>
          </div>

          <p
            v-if="formError"
            class="text-sm text-destructive"
          >
            {{ formError }}
          </p>

          <SheetFooter class="px-0">
            <Button
              type="submit"
              variant="primary"
              :loading="saving"
            >
              <Save v-if="!saving" />
              {{ saving ? 'Salvando...' : 'Salvar' }}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>

    <BuilderFieldSheet
      v-model:open="fieldSheetOpen"
      :field="editingField"
      :loading="false"
      :error-message="null"
      @submit="onFieldSubmit"
    />

    <ConfirmActionDialog
      v-model:open="deleteDialogOpen"
      :icon="Trash2"
      title="Excluir formulário salvo?"
      :description="`O formulário “${templateToDelete?.name ?? ''}” será excluído. As ofertas que já o aplicaram não são alteradas.`"
      :confirm-label="deleting ? 'Excluindo...' : 'Excluir'"
      confirm-variant="destructive"
      :loading="deleting"
      @confirm="confirmDelete"
    />
  </Card>
</template>
