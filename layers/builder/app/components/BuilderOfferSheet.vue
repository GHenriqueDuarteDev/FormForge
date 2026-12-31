<script setup lang="ts">
import { CreateOfferBodySchema, UpdateOfferBodySchema } from '#shared/schemas/offers.schema'
import type { OfferListItem } from '#shared/types/offers'
import { Save } from '@lucide/vue'

const props = defineProps<{
  open: boolean
  landingPageId: string
  offer: OfferListItem | null
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  'saved': [offerId: string]
}>()

const title = ref('')
const summary = ref('')
const locationOrFormat = ref('')
const maxSlots = ref<string | number>('')
const formError = ref<string | null>(null)

const { pending, errorMessage, createOffer, updateOffer } = useOfferMutations()

const isEditing = computed(() => props.offer !== null)

watch(() => props.open, (isOpen) => {
  if (!isOpen) {
    return
  }

  title.value = props.offer?.title ?? ''
  summary.value = props.offer?.summary ?? ''
  locationOrFormat.value = props.offer?.locationOrFormat ?? ''
  maxSlots.value = props.offer?.maxSlots ?? ''
  formError.value = null
})

function toOfferInput() {
  return {
    title: title.value,
    summary: summary.value.trim() || null,
    locationOrFormat: locationOrFormat.value.trim() || null,
    maxSlots: maxSlots.value === '' ? null : Number(maxSlots.value),
  }
}

function onOpenChange(value: boolean) {
  if (pending.value && !value) {
    return
  }

  emit('update:open', value)
}

function finish(offerId: string) {
  emit('update:open', false)
  emit('saved', offerId)
}

async function saveExistingOffer(offer: OfferListItem) {
  const parsed = UpdateOfferBodySchema.safeParse(toOfferInput())
  if (!parsed.success) {
    formError.value = getFirstIssueMessage(parsed.error)
    return
  }

  const saved = await updateOffer(props.landingPageId, offer.id, parsed.data)
  if (!saved) {
    formError.value = errorMessage.value
    return
  }

  finish(offer.id)
}

async function createNewOffer() {
  const parsed = CreateOfferBodySchema.safeParse(toOfferInput())
  if (!parsed.success) {
    formError.value = getFirstIssueMessage(parsed.error)
    return
  }

  const offerId = await createOffer(props.landingPageId, parsed.data)
  if (!offerId) {
    formError.value = errorMessage.value
    return
  }

  finish(offerId)
}

function onSubmit() {
  formError.value = null

  if (props.offer) {
    return saveExistingOffer(props.offer)
  }

  return createNewOffer()
}
</script>

<template>
  <Sheet
    :open="open"
    @update:open="onOpenChange"
  >
    <SheetContent class="overflow-y-auto">
      <SheetHeader>
        <SheetTitle>{{ isEditing ? 'Editar oferta' : 'Nova oferta' }}</SheetTitle>
        <SheetDescription>
          A alteração é salva assim que você confirmar.
        </SheetDescription>
      </SheetHeader>

      <form
        class="flex flex-1 flex-col gap-4 px-4"
        @submit.prevent="onSubmit"
      >
        <div class="flex flex-col gap-2">
          <Label for="offer-title">Título</Label>
          <Input
            id="offer-title"
            v-model="title"
            placeholder="Ex.: Oficina de Vue"
          />
        </div>

        <div class="flex flex-col gap-2">
          <Label for="offer-summary">Resumo</Label>
          <Textarea
            id="offer-summary"
            v-model="summary"
            placeholder="Opcional"
          />
        </div>

        <div class="flex flex-col gap-2">
          <Label for="offer-location">Local ou formato</Label>
          <Input
            id="offer-location"
            v-model="locationOrFormat"
            placeholder="Ex.: Online, Auditório 2"
          />
        </div>

        <div class="flex flex-col gap-2">
          <Label for="offer-max-slots">Vagas</Label>
          <Input
            id="offer-max-slots"
            v-model="maxSlots"
            type="number"
            min="1"
            placeholder="Sem limite"
          />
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
            :loading="pending"
          >
            <Save v-if="!pending" />
            {{ pending ? 'Salvando...' : 'Salvar' }}
          </Button>
        </SheetFooter>
      </form>
    </SheetContent>
  </Sheet>
</template>
