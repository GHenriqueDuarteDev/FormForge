<script setup lang="ts">
import { DEFAULT_THEME_CONFIG } from '#shared/constants/theme-config'
import { Plus, X } from '@lucide/vue'

const SLUG_IN_USE_MESSAGE = 'Este slug já está em uso'
const DUPLICATE_TITLE_MESSAGE = 'Já existe uma página com este nome. Altere o nome para criar outra.'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  'created': [landingPageId: string]
}>()

const title = ref('')
const description = ref('')
const formError = ref<string | null>(null)

const { pending, errorMessage, createLandingPage } = useCreateLandingPage()

watch(() => props.open, (isOpen) => {
  if (!isOpen) {
    return
  }

  title.value = ''
  description.value = ''
  formError.value = null
})

function onOpenChange(value: boolean) {
  if (pending.value && !value) {
    return
  }

  emit('update:open', value)
}

function resolveCreateError(message: string | null) {
  if (message === SLUG_IN_USE_MESSAGE) {
    return DUPLICATE_TITLE_MESSAGE
  }

  return message
}

async function onSubmit() {
  formError.value = null

  const nextTitle = title.value.trim()
  const nextDescription = description.value.trim()
  const nextSlug = slugify(nextTitle)

  if (!nextTitle || !nextDescription) {
    formError.value = 'Informe o nome e a descrição da página.'
    return
  }

  if (!nextSlug) {
    formError.value = 'Informe um nome que gere um endereço válido.'
    return
  }

  const landingPageId = await createLandingPage({
    title: nextTitle,
    slug: nextSlug,
    description: nextDescription,
    themeConfig: { ...DEFAULT_THEME_CONFIG },
  })

  if (!landingPageId) {
    formError.value = resolveCreateError(errorMessage.value)
    return
  }

  emit('update:open', false)
  emit('created', landingPageId)
}
</script>

<template>
  <Dialog
    :open="open"
    @update:open="onOpenChange"
  >
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Nova página</DialogTitle>
        <DialogDescription>
          Informe o nome e a descrição da página. O endereço é gerado a partir do nome e pode ser alterado no builder.
        </DialogDescription>
      </DialogHeader>

      <form
        class="flex flex-col gap-4"
        @submit.prevent="onSubmit"
      >
        <div class="flex flex-col gap-2">
          <Label for="page-title">Nome da página</Label>
          <Input
            id="page-title"
            v-model="title"
            placeholder="Ex.: Semana da Tecnologia"
          />
        </div>

        <div class="flex flex-col gap-2">
          <Label for="page-description">Descrição</Label>
          <Textarea
            id="page-description"
            v-model="description"
            placeholder="Explique do que se trata esta página."
          />
        </div>

        <p
          v-if="formError"
          class="text-sm text-destructive"
        >
          {{ formError }}
        </p>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            :disabled="pending"
            @click="emit('update:open', false)"
          >
            <X />
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="primary"
            :loading="pending"
          >
            <Plus v-if="!pending" />
            {{ pending ? 'Criando...' : 'Criar' }}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
