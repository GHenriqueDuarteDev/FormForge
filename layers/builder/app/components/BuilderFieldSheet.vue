<script setup lang="ts">
import { createId } from '@paralleldrive/cuid2'
import { Save } from '@lucide/vue'
import { DYNAMIC_FIELD_TYPES } from '#shared/constants/field-types'
import type { DynamicFieldType } from '#shared/constants/field-types'
import { DynamicFormFieldSchema } from '#shared/schemas/form-fields.schema'
import type { DynamicFormField } from '#shared/types/form-fields'

const TYPES_WITH_OPTIONS: DynamicFieldType[] = ['select', 'radio']

const props = defineProps<{
  open: boolean
  field: DynamicFormField | null
  loading: boolean
  errorMessage: string | null
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  'submit': [field: DynamicFormField]
}>()

const label = ref('')
const placeholder = ref('')
const type = ref<DynamicFieldType>('text')
const required = ref(false)
const optionsText = ref('')
const formError = ref<string | null>(null)

const hasOptions = computed(() => TYPES_WITH_OPTIONS.includes(type.value))

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) {
      return
    }

    label.value = props.field?.label ?? ''
    placeholder.value = props.field?.placeholder ?? ''
    type.value = props.field?.type ?? 'text'
    required.value = props.field?.required ?? false
    optionsText.value = props.field?.options?.join('\n') ?? ''
    formError.value = null
  },
)

function parseOptions() {
  return optionsText.value
    .split('\n')
    .map(option => option.trim())
    .filter(Boolean)
}

function onOpenChange(value: boolean) {
  if (props.loading && !value) {
    return
  }

  emit('update:open', value)
}

function onSubmit() {
  formError.value = null

  const parsed = DynamicFormFieldSchema.safeParse({
    ...props.field,
    id: props.field?.id ?? `fld_${createId()}`,
    label: label.value,
    placeholder: placeholder.value.trim() || undefined,
    type: type.value,
    required: required.value,
    options: hasOptions.value ? parseOptions() : undefined,
    order: props.field?.order ?? 0,
  })

  if (!parsed.success) {
    formError.value = getFirstIssueMessage(parsed.error)
    return
  }

  emit('submit', parsed.data)
}
</script>

<template>
  <Sheet
    :open="open"
    @update:open="onOpenChange"
  >
    <SheetContent class="overflow-y-auto">
      <SheetHeader>
        <SheetTitle>
          {{
            field ? "Editar pergunta" : "Nova pergunta"
          }}
        </SheetTitle>
        <SheetDescription>
          A alteração é salva assim que você confirmar.
        </SheetDescription>
      </SheetHeader>

      <form
        class="flex flex-1 flex-col gap-4 px-4"
        @submit.prevent="onSubmit"
      >
        <div class="flex flex-col gap-2">
          <Label for="field-label">Pergunta</Label>
          <Input
            id="field-label"
            v-model="label"
            placeholder="Ex.: Nome completo"
          />
        </div>

        <div class="flex flex-col gap-2">
          <Label for="field-type">Tipo de resposta</Label>
          <Select v-model="type">
            <SelectTrigger
              id="field-type"
              class="w-full"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem
                v-for="fieldType in DYNAMIC_FIELD_TYPES"
                :key="fieldType"
                :value="fieldType"
              >
                {{ FIELD_TYPE_LABELS[fieldType] }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div class="flex flex-col gap-2">
          <Label for="field-placeholder">Texto de exemplo</Label>
          <Input
            id="field-placeholder"
            v-model="placeholder"
            placeholder="Opcional"
          />
        </div>

        <div
          v-if="hasOptions"
          class="flex flex-col gap-2"
        >
          <Label for="field-options">Opções (uma por linha)</Label>
          <Textarea
            id="field-options"
            v-model="optionsText"
            placeholder="Ex.: Manhã"
          />
        </div>

        <div class="flex min-h-11 items-center gap-2">
          <Checkbox
            id="field-required"
            :model-value="required"
            @update:model-value="required = $event === true"
          />
          <Label for="field-required">Resposta obrigatória</Label>
        </div>

        <p
          v-if="formError || errorMessage"
          class="text-sm text-destructive"
        >
          {{ formError || errorMessage }}
        </p>

        <SheetFooter class="px-0">
          <Button
            type="submit"
            variant="primary"
            :loading="loading"
          >
            <Save v-if="!loading" />
            {{ loading ? "Salvando..." : "Salvar" }}
          </Button>
        </SheetFooter>
      </form>
    </SheetContent>
  </Sheet>
</template>
