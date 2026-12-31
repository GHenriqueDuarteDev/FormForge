<script setup lang="ts">
import { Pencil, Trash2 } from '@lucide/vue'
import { cn } from 'cn'
import type { OfferListItem } from '#shared/types/offers'

const props = defineProps<{
  offer: OfferListItem
  selected: boolean
}>()

const emit = defineEmits<{
  select: []
  edit: []
  delete: []
}>()

const questionsLabel = computed(() => {
  const total = props.offer.formFieldsSchema.length
  return total === 1 ? '1 pergunta' : `${total} perguntas`
})
</script>

<template>
  <div
    :class="cn(
      'flex items-center gap-1 rounded-lg border px-3 py-2 transition-colors',
      selected ? 'border-primary/60 bg-primary/10' : 'hover:border-white/12',
    )"
  >
    <button
      type="button"
      class="min-h-11 min-w-0 flex-1 text-left outline-none"
      :aria-pressed="selected"
      @click="emit('select')"
    >
      <p class="truncate text-sm font-medium">
        {{ offer.title }}
      </p>
      <p class="text-xs text-muted-foreground">
        {{ questionsLabel }}
      </p>
    </button>

    <Button
      variant="ghost"
      size="icon"
      aria-label="Editar oferta"
      @click="emit('edit')"
    >
      <Pencil />
    </Button>
    <Button
      variant="ghost"
      size="icon"
      aria-label="Excluir oferta"
      @click="emit('delete')"
    >
      <Trash2 />
    </Button>
  </div>
</template>
