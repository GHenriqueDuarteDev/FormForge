<script setup lang="ts">
import { Plus, Trash2 } from '@lucide/vue'
import type { OfferListItem } from '#shared/types/offers'

const props = defineProps<{
  landingPageId: string
  offers: OfferListItem[]
}>()

const emit = defineEmits<{
  changed: []
}>()

const builderDraft = useBuilderDraftStore()
const { selectedOfferId } = storeToRefs(builderDraft)
const {
  pending: deleting,
  errorMessage: deleteError,
  deleteOffer,
} = useOfferMutations()

const sheetOpen = ref(false)
const editingOffer = ref<OfferListItem | null>(null)
const deleteDialogOpen = ref(false)
const offerToDelete = ref<OfferListItem | null>(null)

function openCreateSheet() {
  editingOffer.value = null
  sheetOpen.value = true
}

defineExpose({
  openCreateSheet,
})

function openEditSheet(offer: OfferListItem) {
  editingOffer.value = offer
  sheetOpen.value = true
}

function openDeleteDialog(offer: OfferListItem) {
  offerToDelete.value = offer
  deleteDialogOpen.value = true
}

function onOfferSaved(offerId: string) {
  builderDraft.selectOffer(offerId)
  emit('changed')
}

async function onDeleteConfirm() {
  const offer = offerToDelete.value
  if (!offer) {
    return
  }

  const deleted = await deleteOffer(props.landingPageId, offer.id)
  deleteDialogOpen.value = false

  if (!deleted) {
    return
  }

  if (selectedOfferId.value === offer.id) {
    builderDraft.selectOffer(null)
  }
  emit('changed')
}
</script>

<template>
  <Card class="gap-3 p-4">
    <header class="flex items-center justify-between gap-2">
      <div>
        <h2 class="text-lg font-semibold">
          Ofertas
        </h2>
        <p class="text-xs text-muted-foreground">
          Selecione para editar as perguntas.
        </p>
      </div>
      <Button
        variant="outline"
        @click="openCreateSheet"
      >
        <Plus />
        Nova
      </Button>
    </header>

    <p
      v-if="offers.length === 0"
      class="rounded-lg border border-dashed p-3 text-sm text-muted-foreground"
    >
      Nenhuma oferta ainda. Crie a primeira para montar o formulário.
    </p>

    <ul
      v-else
      class="flex flex-col gap-2"
    >
      <li
        v-for="offer in offers"
        :key="offer.id"
      >
        <BuilderOfferCard
          :offer="offer"
          :selected="offer.id === selectedOfferId"
          @select="builderDraft.selectOffer(offer.id)"
          @edit="openEditSheet(offer)"
          @delete="openDeleteDialog(offer)"
        />
      </li>
    </ul>

    <p
      v-if="deleteError"
      class="text-xs text-destructive"
    >
      {{ deleteError }}
    </p>

    <BuilderOfferSheet
      v-model:open="sheetOpen"
      :landing-page-id="landingPageId"
      :offer="editingOffer"
      @saved="onOfferSaved"
    />

    <ConfirmActionDialog
      v-model:open="deleteDialogOpen"
      :icon="Trash2"
      title="Excluir oferta?"
      :description="`A oferta “${offerToDelete?.title ?? ''}” e as perguntas dela serão excluídas.`"
      :confirm-label="deleting ? 'Excluindo...' : 'Excluir'"
      confirm-variant="destructive"
      :loading="deleting"
      @confirm="onDeleteConfirm"
    />
  </Card>
</template>
