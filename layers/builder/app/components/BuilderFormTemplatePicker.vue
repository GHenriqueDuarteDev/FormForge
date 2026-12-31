<script setup lang="ts">
import { Check, Replace } from '@lucide/vue'

const props = defineProps<{
  landingPageId: string
  offerId: string
}>()

const emit = defineEmits<{
  applied: []
}>()

const { formTemplates, pending: loadingTemplates } = useFormTemplates()
const { pending: applying, errorMessage, applyFormTemplate } = useOfferMutations()

const templateId = ref('')
const confirmOpen = ref(false)

const selectedTemplateName = computed(
  () => formTemplates.value.find(template => template.id === templateId.value)?.name ?? '',
)

async function onConfirm() {
  const applied = await applyFormTemplate(props.landingPageId, props.offerId, templateId.value)
  confirmOpen.value = false

  if (!applied) {
    return
  }

  templateId.value = ''
  emit('applied')
}
</script>

<template>
  <div class="flex flex-col gap-2 border-t pt-3">
    <Label for="builder-template">Usar um template</Label>

    <BuilderFormTemplatePickerSkeleton v-if="loadingTemplates" />

    <p
      v-else-if="formTemplates.length === 0"
      class="text-xs text-muted-foreground"
    >
      Nenhum template salvo ainda.
    </p>

    <div
      v-else
      class="flex gap-2"
    >
      <Select v-model="templateId">
        <SelectTrigger
          id="builder-template"
          class="min-w-0 flex-1"
        >
          <SelectValue placeholder="Escolha um template" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            v-for="template in formTemplates"
            :key="template.id"
            :value="template.id"
          >
            {{ template.name }} ({{ template.fields.length }})
          </SelectItem>
        </SelectContent>
      </Select>
      <Button
        variant="outline"
        :disabled="!templateId"
        @click="confirmOpen = true"
      >
        <Check />
        Aplicar
      </Button>
    </div>

    <p
      v-if="errorMessage"
      class="text-xs text-destructive"
    >
      {{ errorMessage }}
    </p>

    <ConfirmActionDialog
      v-model:open="confirmOpen"
      :icon="Replace"
      title="Substituir perguntas?"
      :description="`As perguntas atuais desta oferta serão trocadas pelas do template “${selectedTemplateName}”.`"
      :confirm-label="applying ? 'Aplicando...' : 'Aplicar'"
      :loading="applying"
      @confirm="onConfirm"
    />
  </div>
</template>
