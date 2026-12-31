<script setup lang="ts">
import { Check } from '@lucide/vue'
import type { PublishChecklistItem } from '../utils/publish-checklist'

const props = defineProps<{
  items: PublishChecklistItem[]
}>()

const emit = defineEmits<{
  select: [item: PublishChecklistItem]
}>()

const doneCount = computed(() => props.items.filter(item => item.done).length)
</script>

<template>
  <Card class="gap-3 p-4">
    <header class="flex flex-wrap items-baseline justify-between gap-2">
      <div>
        <h2 class="text-lg font-semibold">
          Para publicar
        </h2>
        <p class="text-xs text-muted-foreground">
          Complete os itens abaixo. O próximo passo pendente pode ser aberto daqui.
        </p>
      </div>
      <p class="text-sm text-muted-foreground">
        {{ doneCount }} de {{ items.length }}
      </p>
    </header>

    <ul class="flex flex-col gap-2">
      <li
        v-for="item in items"
        :key="item.id"
      >
        <button
          type="button"
          class="flex min-h-11 w-full items-start gap-2 rounded-md px-1 py-2 text-left text-sm"
          :class="item.done ? 'text-muted-foreground' : 'text-foreground hover:bg-white/5'"
          :disabled="item.done"
          @click="emit('select', item)"
        >
          <span
            class="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-sm border"
            :class="item.done ? 'border-primary bg-primary/20 text-primary' : 'border-white/30'"
            aria-hidden="true"
          >
            <Check
              v-if="item.done"
              class="size-3"
            />
          </span>
          <span>{{ item.label }}</span>
        </button>
      </li>
    </ul>
  </Card>
</template>
