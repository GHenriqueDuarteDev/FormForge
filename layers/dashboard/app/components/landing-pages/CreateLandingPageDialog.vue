<script setup lang="ts">
import { DEFAULT_THEME_CONFIG } from '#shared/constants/theme-config'
import { Plus, X } from '@lucide/vue'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  'created': [landingPageId: string]
}>()

const title = ref('')
const slug = ref('')
const description = ref('')
const slugEdited = ref(false)
const formError = ref<string | null>(null)
const primaryColor = ref(DEFAULT_THEME_CONFIG.primaryColor)
const secondaryColor = ref(DEFAULT_THEME_CONFIG.secondaryColor)
const backgroundColor = ref(DEFAULT_THEME_CONFIG.backgroundColor)
const textColor = ref(DEFAULT_THEME_CONFIG.textColor)

const { pending, errorMessage, createLandingPage } = useCreateLandingPage()

watch(() => props.open, (isOpen) => {
  if (!isOpen) {
    return
  }

  title.value = ''
  slug.value = ''
  description.value = ''
  slugEdited.value = false
  formError.value = null
  primaryColor.value = DEFAULT_THEME_CONFIG.primaryColor
  secondaryColor.value = DEFAULT_THEME_CONFIG.secondaryColor
  backgroundColor.value = DEFAULT_THEME_CONFIG.backgroundColor
  textColor.value = DEFAULT_THEME_CONFIG.textColor
})

watch(title, (value) => {
  if (slugEdited.value) {
    return
  }

  slug.value = slugify(value)
})

function onSlugInput(value: string | number) {
  const nextSlug = String(value)
  slug.value = nextSlug
  if (nextSlug !== slugify(title.value)) {
    slugEdited.value = true
  }
}

function onOpenChange(value: boolean) {
  if (pending.value && !value) {
    return
  }

  emit('update:open', value)
}

async function onSubmit() {
  formError.value = null

  const nextTitle = title.value.trim()
  const nextSlug = slug.value.trim()
  const nextDescription = description.value.trim()

  if (!nextTitle || !nextSlug || !nextDescription) {
    formError.value = 'Informe o nome, o endereço e a descrição da página.'
    return
  }

  const landingPageId = await createLandingPage({
    title: nextTitle,
    slug: nextSlug,
    description: nextDescription,
    themeConfig: {
      primaryColor: primaryColor.value,
      secondaryColor: secondaryColor.value,
      backgroundColor: backgroundColor.value,
      textColor: textColor.value,
    },
  })

  if (!landingPageId) {
    formError.value = errorMessage.value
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
    <DialogContent class="max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Nova página</DialogTitle>
        <DialogDescription>
          Informe o nome, a descrição e as cores da página. O endereço é gerado automaticamente e pode ser alterado.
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
          <Label for="page-slug">Endereço (slug)</Label>
          <Input
            id="page-slug"
            :model-value="slug"
            placeholder="semana-da-tecnologia"
            @update:model-value="onSlugInput"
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

        <div class="grid gap-3 sm:grid-cols-2">
          <div class="flex flex-col gap-2">
            <Label for="page-primary-color">Cor primária</Label>
            <ColorPicker
              id="page-primary-color"
              v-model="primaryColor"
            />
          </div>
          <div class="flex flex-col gap-2">
            <Label for="page-secondary-color">Cor secundária</Label>
            <ColorPicker
              id="page-secondary-color"
              v-model="secondaryColor"
            />
          </div>
          <div class="flex flex-col gap-2">
            <Label for="page-background-color">Cor de fundo</Label>
            <ColorPicker
              id="page-background-color"
              v-model="backgroundColor"
            />
          </div>
          <div class="flex flex-col gap-2">
            <Label for="page-text-color">Cor do texto</Label>
            <ColorPicker
              id="page-text-color"
              v-model="textColor"
            />
          </div>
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
